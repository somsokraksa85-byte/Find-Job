import toast from "react-hot-toast";
import { timeAgo } from "./date";

/** One to three emoji and nothing else: shown big */
export const ONLY_EMOJI = /^(?:\p{Extended_Pictographic}[\u{1F3FB}-\u{1F3FF}\uFE0F]?\s*){1,3}$/u;

export const EMOJIS = "😀 😊 😂 😍 🥰 😎 🤔 😅 😢 😮 👍 👎 👏 🙏 🤝 💪 👋 🎉 ❤️ 🔥 ⭐ ✅ ❌ 💼 📄 📅 ⏰ 📞 📍 🏢".split(" ");
export const REACTIONS = ["👍", "❤️", "😂", "🎉", "😮", "🙏"];
const EDIT_HOURS = 48;
export const MAX_FILES = 10;
const MAX_BYTES = 2 * 1024 * 1024;
const MAX_SIDE = 1600;
const TYPES = ["jpg", "jpeg", "png", "webp", "gif", "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "zip"];
export const FILE_ACCEPT = TYPES.map((type) => `.${type}`).join();

/** 320 KB, 1.4 MB */
export const sizeText = (bytes) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

// Copies the text of a message
export const copyText = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("បានចម្លង");
  } catch {
    toast.error("មិនអាចចម្លងបានទេ");
  }
};

/** One line about a message, for a quote */
export const messageLine = (item) => item.message || (item.file?.image ? "រូបភាព" : `ឯកសារ៖ ${item.file?.name || ""}`);

export const canEdit = (item) => item.mine && !item.pending && Date.now() - new Date(item.created_at) < EDIT_HOURS * 3600000;

/** Under the name: typing, online, or when the person was last here */
export const presenceText = (partner, otherwise) => {
  if (partner?.typing) return "កំពុងសរសេរ";
  if (partner?.online) return "កំពុងអនឡាញ";
  return partner?.last_seen_at ? `ឃើញចុងក្រោយ ${timeAgo(partner.last_seen_at)}` : otherwise;
};

// Photos from a phone are too big to send. This also removes the place where the photo was taken.
const shrink = async (file) => {
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  const blob = await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.85));
  return new File([blob], `${file.name.replace(/\.[^.]+$/, "") || "photo"}.jpg`, { type: "image/jpeg" });
};

/** A file ready to send: { file, preview }. Throws an Error with a Khmer message when it cannot be sent. */
export const prepareFile = async (original) => {
  let file = original;
  let size = null;
  if (original.type.startsWith("image/")) {
    try {
      if (original.type !== "image/gif") file = await shrink(original);
      const picture = await createImageBitmap(file);
      size = { width: picture.width, height: picture.height };
      picture.close();
    } catch {
      throw new Error(`មិនអាចបើករូបភាព ${original.name} បានទេ`);
    }
  }
  if (!TYPES.includes(file.name.split(".").pop().toLowerCase())) throw new Error(`មិនអាចផ្ញើឯកសារប្រភេទនេះបានទេ៖ ${original.name}`);
  if (file.size > MAX_BYTES) throw new Error(`${original.name} ធំជាង 2 MB`);
  return { file, preview: { url: URL.createObjectURL(file), name: file.name, size: file.size, image: Boolean(size), ...size } };
};
