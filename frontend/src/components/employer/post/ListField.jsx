import React from "react";
import { List } from "lucide-react";
import FormField from "@/components/common/FormField";
import { Button } from "@/components/ui/button";

// insertText keeps the browser's own undo (Ctrl+Z) working
const type = (text) => document.execCommand("insertText", false, text);

/** Text area for lists: Enter starts the next point, Enter on an empty point ends the list */
const ListField = (props) => {
  const continueList = (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    const { value, selectionStart, selectionEnd } = event.target;
    const lineStart = value.lastIndexOf("\n", selectionStart - 1) + 1;
    const line = value.slice(lineStart, selectionStart);
    if (!line.startsWith("•")) return;
    event.preventDefault();
    if (line.trim() === "•") {
      event.target.setSelectionRange(lineStart, selectionEnd);
      document.execCommand("delete");
    } else type("\n• ");
  };

  const addPoint = () => {
    const area = document.getElementById(props.name);
    area.focus();
    area.setSelectionRange(area.value.length, area.value.length);
    type(area.value && !area.value.endsWith("\n") ? "\n• " : "• ");
  };

  return (
    <div className="space-y-2">
      <FormField type="textarea" maxLength={5000} onKeyDown={continueList} {...props} />
      <Button type="button" variant="secondary" size="lg" onClick={addPoint}>
        <List /> បន្ថែមចំណុច
      </Button>
    </div>
  );
};

export default ListField;
