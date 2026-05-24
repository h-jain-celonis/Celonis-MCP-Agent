"use client";

import { MessageSquare, Plus, Search } from "lucide-react";
import type { Conversation } from "@/lib/types";

type ConversationSidebarProps = {
  conversations: Conversation[];
  onNewChat: () => void;
};

export function ConversationSidebar({ conversations, onNewChat }: ConversationSidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-logo">celonis</div>
        <button className="new-chat" type="button" onClick={onNewChat}>
          <Plus size={16} />
          New chat
        </button>
      </div>
      <label className="sidebar-search">
        <Search size={16} />
        <input placeholder="Search conversations" />
      </label>
      <nav className="conversation-list" aria-label="Conversations">
        {conversations.map((conversation) => (
          <button key={conversation.id} type="button">
            <MessageSquare size={16} />
            <span>
              <strong>{conversation.title}</strong>
              <small>{conversation.domain.toUpperCase()} - {conversation.updatedAt}</small>
            </span>
          </button>
        ))}
      </nav>
    </aside>
  );
}
