/** Shows an input of the page and puts the cursor in it */
export const goToField = (id) => {
  const element = document.getElementById(id);
  element?.scrollIntoView({ behavior: "smooth", block: "center" });
  element?.focus({ preventScroll: true });
};
