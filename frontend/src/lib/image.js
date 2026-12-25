/** Reads a picture and returns a small square JPEG as a data address, so profile pictures stay light */
export const squareImage = async (file, size = 256) => {
  const picture = await createImageBitmap(file);
  const side = Math.min(picture.width, picture.height);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const paper = canvas.getContext("2d");
  paper.fillStyle = "#fff";
  paper.fillRect(0, 0, size, size);
  paper.drawImage(picture, (picture.width - side) / 2, (picture.height - side) / 2, side, side, 0, 0, size, size);
  return canvas.toDataURL("image/jpeg", 0.85);
};

/** Makes a big picture smaller before it is sent. SVG and GIF stay as they are. */
export const shrinkImage = async (file, maxSide, type = "image/jpeg") => {
  if (/svg|gif/.test(file.type)) return file;
  const picture = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const paper = canvas.getContext("2d");
  // JPEG has no see-through parts: they would turn black
  if (type === "image/jpeg") {
    paper.fillStyle = "#fff";
    paper.fillRect(0, 0, canvas.width, canvas.height);
  }
  paper.drawImage(picture, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, type, 0.85));
  return new File([blob], `image.${type.split("/")[1]}`, { type });
};
