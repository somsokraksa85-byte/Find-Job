import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export const chatName = (chat) => chat?.company_name || chat?.name || "អ្នកប្រើប្រាស់";

/** Company logo, own photo, or the first letter */
const ChatAvatar = ({ chat, className = "size-12" }) => (
  <Avatar className={className}>
    <AvatarImage
      src={chat?.company_logo || chat?.avatar || undefined}
      alt=""
      className={chat?.company_logo ? "bg-white object-contain" : ""}
    />
    <AvatarFallback className="bg-blue-100 text-blue-700 font-bold">{chatName(chat).charAt(0).toUpperCase()}</AvatarFallback>
  </Avatar>
);

export default ChatAvatar;
