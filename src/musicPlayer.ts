import { closeOnOutsideClick } from "./dialogs";
import { type Position, clampPosition, loadCompact, loadPosition, saveCompact, savePosition } from "./playerLayout";
import { type RecentVideo, addRecent, loadRecent, removeRecent, saveRecent, setRecentTitle } from "./musicHistory";
import { parseYouTubeId, playerErrorMessage } from "./youtube";

/** YouTube's player script calls this global function once it has loaded. */
declare global {
  interface Window {
    onYouTubeIframeAPIReady?: () => void;
  }
}

const panel = document.querySelector<HTMLDialogElement>("#music-panel")!;
const openButton = document.querySelector<HTMLButtonElement>("#music-toggle")!;
const closeButton = document.querySelector<HTMLButtonElement>("#music-close")!;
const form = document.querySelector<HTMLFormElement>("#music-form")!;
const linkInput = document.querySelector<HTMLInputElement>("#music-link")!;
const errorMessage = document.querySelector<HTMLParagraphElement>("#music-error")!;
const recentSection = document.querySelector<HTMLElement>("#music-recent")!;
const recentList = document.querySelector<HTMLUListElement>("#music-recent-list")!;
const playerCard = document.querySelector<HTMLDivElement>("#music-player")!;
const stopButton = document.querySelector<HTMLButtonElement>("#music-stop")!;
const handle = document.querySelector<HTMLDivElement>("#music-handle")!;
const sizeButton = document.querySelector<HTMLButtonElement>("#music-size")!;
const videoArea = document.querySelector<HTMLDivElement>("#music-video")!;

let recent: RecentVideo[] = loadRecent();
let player: YT.Player | null = null;
let currentVideoId: string | null = null;
let apiReady: Promise<void> | null = null;
/** Where the player was dragged to, or null to sit in its default bottom-right corner. */
let position: Position | null = loadPosition();

/** Loads YouTube's player code the first time music is played, instead of on every visit. */
function loadYouTubeApi(): Promise<void> {
  apiReady ??= new Promise((resolve, reject) => {
    window.onYouTubeIframeAPIReady = () => resolve();
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      apiReady = null;
      reject(new Error("YouTube couldn't be reached"));
    };
    document.head.append(script);
  });
  return apiReady;
}

function showError(message: string): void {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
  if (!panel.open) panel.showModal();
}

function updateRecent(newRecent: RecentVideo[]): void {
  recent = newRecent;
  saveRecent(recent);
  renderRecent();
}

function renderRecent(): void {
  recentSection.hidden = recent.length === 0;
  recentList.replaceChildren(
    ...recent.map(({ videoId, title }) => {
      const item = document.createElement("li");
      item.className = "recent-item";
      item.classList.toggle("playing", videoId === currentVideoId);

      const playButton = document.createElement("button");
      playButton.type = "button";
      playButton.className = "recent-play";
      playButton.textContent = title ?? `youtu.be/${videoId}`;
      playButton.setAttribute("aria-label", `Play ${title ?? "this video"}`);
      playButton.addEventListener("click", () => void playVideo(videoId));

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "delete";
      remove.textContent = "×";
      remove.setAttribute("aria-label", `Remove ${title ?? "this video"} from recently played`);
      remove.addEventListener("click", () => updateRecent(removeRecent(recent, videoId)));

      item.append(playButton, remove);
      return item;
    }),
  );
}

function onStateChange(event: YT.OnStateChangeEvent): void {
  // Loop forever: when the video ends, start it again from the beginning.
  if (event.data === YT.PlayerState.ENDED) {
    event.target.seekTo(0, true);
    event.target.playVideo();
  }
  if (event.data === YT.PlayerState.PLAYING && currentVideoId !== null) {
    const { title } = event.target.getVideoData();
    if (title) updateRecent(setRecentTitle(recent, currentVideoId, title));
  }
}

async function playVideo(videoId: string): Promise<void> {
  errorMessage.hidden = true;
  currentVideoId = videoId;
  updateRecent(addRecent(recent, videoId));
  playerCard.hidden = false;
  document.body.classList.add("music-on");
  placePlayer();
  if (panel.open) panel.close();

  if (player !== null) {
    player.loadVideoById(videoId);
    return;
  }
  try {
    await loadYouTubeApi();
  } catch {
    stop();
    showError("YouTube couldn't be reached. Check your internet connection and try again.");
    return;
  }
  player = new YT.Player("music-frame", {
    host: "https://www.youtube-nocookie.com",
    videoId,
    playerVars: { autoplay: 1, playsinline: 1, rel: 0 },
    events: {
      onReady: (event) => event.target.playVideo(),
      onStateChange,
      onError: (event) => {
        // A video that can't play here shouldn't stay in the recent list.
        if (currentVideoId !== null) updateRecent(removeRecent(recent, currentVideoId));
        stop();
        showError(playerErrorMessage(event.data));
      },
    },
  });
}

/** Removes the player entirely, so nothing can keep playing out of sight; the next song creates a fresh one. */
function stop(): void {
  player?.destroy();
  player = null;
  if (document.getElementById("music-frame") === null) {
    const frame = document.createElement("div");
    frame.id = "music-frame";
    videoArea.append(frame);
  }
  currentVideoId = null;
  playerCard.hidden = true;
  document.body.classList.remove("music-on");
  renderRecent();
}

/** Moves the player to its saved spot, kept on screen; without one it stays in the default corner. */
function placePlayer(): void {
  if (position === null || playerCard.hidden) return;
  const viewport = { width: window.innerWidth, height: window.innerHeight };
  position = clampPosition(position, playerCard.getBoundingClientRect(), viewport);
  playerCard.style.left = `${position.x}px`;
  playerCard.style.top = `${position.y}px`;
  playerCard.style.right = "auto";
  playerCard.style.bottom = "auto";
}

function moveTo(next: Position): void {
  position = next;
  placePlayer();
}

/** Lets the player be dragged by its grab bar with a mouse or finger, or nudged with the arrow keys. */
function enableDragging(): void {
  let grabOffset: Position | null = null;

  handle.addEventListener("pointerdown", (event) => {
    const box = playerCard.getBoundingClientRect();
    grabOffset = { x: event.clientX - box.left, y: event.clientY - box.top };
    handle.setPointerCapture(event.pointerId);
    // The video would otherwise swallow pointer movement while dragging over it.
    playerCard.classList.add("dragging");
  });
  handle.addEventListener("pointermove", (event) => {
    if (grabOffset !== null) moveTo({ x: event.clientX - grabOffset.x, y: event.clientY - grabOffset.y });
  });
  const endDrag = () => {
    if (grabOffset === null) return;
    grabOffset = null;
    playerCard.classList.remove("dragging");
    if (position !== null) savePosition(position);
  };
  handle.addEventListener("pointerup", endDrag);
  handle.addEventListener("pointercancel", endDrag);

  const ARROW_STEPS: Record<string, Position> = {
    ArrowLeft: { x: -24, y: 0 },
    ArrowRight: { x: 24, y: 0 },
    ArrowUp: { x: 0, y: -24 },
    ArrowDown: { x: 0, y: 24 },
  };
  handle.addEventListener("keydown", (event) => {
    const step = ARROW_STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const box = playerCard.getBoundingClientRect();
    moveTo({ x: box.left + step.x, y: box.top + step.y });
    if (position !== null) savePosition(position);
  });

  window.addEventListener("resize", placePlayer);
}

/** How close (in pixels) the mouse must come before the player's bar fades in. */
const REVEAL_DISTANCE = 30;

/**
 * Shows the player's bar when the mouse comes near. Hover alone isn't enough: once the mouse is over the
 * YouTube video, this page stops seeing it, so the last position seen (right beside the player) keeps the bar shown.
 */
function revealBarNearPointer(): void {
  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || playerCard.hidden) return;
    const box = playerCard.getBoundingClientRect();
    const near =
      event.clientX >= box.left - REVEAL_DISTANCE &&
      event.clientX <= box.right + REVEAL_DISTANCE &&
      event.clientY >= box.top - REVEAL_DISTANCE &&
      event.clientY <= box.bottom + REVEAL_DISTANCE;
    playerCard.classList.toggle("pointer-near", near);
  });
  document.documentElement.addEventListener("pointerleave", () => playerCard.classList.remove("pointer-near"));
}

/** Switches between the normal player and the compact square, the smallest size YouTube allows. */
function setCompact(compact: boolean): void {
  playerCard.classList.toggle("compact", compact);
  sizeButton.setAttribute("aria-pressed", String(compact));
  sizeButton.setAttribute("aria-label", compact ? "Make the player bigger" : "Make the player smaller");
  saveCompact(compact);
  placePlayer();
}

export function initMusic(): void {
  enableDragging();
  revealBarNearPointer();
  setCompact(loadCompact());
  sizeButton.addEventListener("click", () => setCompact(!playerCard.classList.contains("compact")));
  renderRecent();
  openButton.addEventListener("click", () => {
    errorMessage.hidden = true;
    panel.showModal();
  });
  closeButton.addEventListener("click", () => panel.close());
  closeOnOutsideClick(panel);
  stopButton.addEventListener("click", stop);
  linkInput.addEventListener("input", () => (errorMessage.hidden = true));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const videoId = parseYouTubeId(linkInput.value);
    if (videoId === null) {
      showError("That doesn't look like a YouTube video link. Copy the link from the video's Share button and paste it here.");
      linkInput.focus();
      return;
    }
    linkInput.value = "";
    void playVideo(videoId);
  });
}
