import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  Plus,
  Send,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import DemoBadge from '../components/ui/DemoBadge';
import { useApp } from '../context/AppContext';
import { ASSISTANT_SUGGESTIONS } from '../data/platform';
import { getAssistantReply, titleFromQuestion } from '../services/aiAssistant';
import { renderMessageContent } from '../utils/markdown';
import { cn, copyToClipboard, formatTime, nowIso, uid } from '../utils/format';

export default function AiAssistant() {
  const { conversations, setConversations, projects, findings, reviews, memories, toast, profile } = useApp();
  const [activeId, setActiveId] = useState(conversations[0]?.id || null);
  const [draft, setDraft] = useState('');
  const [thinkingId, setThinkingId] = useState(null);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const replyTimerRef = useRef(null);

  const active = conversations.find((conversation) => conversation.id === activeId) || conversations[0] || null;
  const activeThinking = Boolean(active && thinkingId === active.id);

  useEffect(
    () => () => {
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    },
    []
  );

  useEffect(() => {
    if (!conversations.length) setActiveId(null);
    else if (!conversations.some((conversation) => conversation.id === activeId)) setActiveId(conversations[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [active?.messages.length, thinkingId, activeId]);

  const context = useMemo(
    () => ({ projects, findings, reviews, memories, profile }),
    [projects, findings, reviews, memories, profile]
  );

  const newConversation = () => {
    const conversation = {
      id: uid('conv'),
      title: 'New conversation',
      createdAt: nowIso(),
      messages: [],
    };
    setConversations((current) => [conversation, ...current]);
    setActiveId(conversation.id);
    setDraft('');
    inputRef.current?.focus();
  };

  const deleteConversation = (id) => {
    setConversations((current) => current.filter((conversation) => conversation.id !== id));
    toast('Conversation removed from this browser.', 'info', 'Conversation deleted');
  };

  const send = (rawText) => {
    const text = String(rawText || '').trim();
    if (!text || thinkingId) return;

    let conversationId = active?.id;
    const userMessage = { id: uid('msg'), role: 'user', content: text, ts: nowIso() };

    if (!conversationId) {
      conversationId = uid('conv');
      const conversation = {
        id: conversationId,
        title: titleFromQuestion(text),
        createdAt: nowIso(),
        messages: [userMessage],
      };
      setConversations((current) => [conversation, ...current]);
      setActiveId(conversationId);
    } else {
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                title:
                  conversation.messages.length === 0 ? titleFromQuestion(text) : conversation.title,
                messages: [...conversation.messages, userMessage],
              }
            : conversation
        )
      );
    }

    setDraft('');
    setThinkingId(conversationId);

    if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    replyTimerRef.current = window.setTimeout(() => {
      replyTimerRef.current = null;
      const reply = getAssistantReply(text, context);
      const assistantMessage = { id: uid('msg'), role: 'assistant', content: reply, ts: nowIso() };
      setConversations((current) =>
        current.map((conversation) =>
          conversation.id === conversationId
            ? { ...conversation, messages: [...conversation.messages, assistantMessage] }
            : conversation
        )
      );
      setThinkingId((current) => (current === conversationId ? null : current));
    }, 850);
  };

  const copyMessage = async (content) => {
    const ok = await copyToClipboard(content);
    if (ok) toast('Assistant reply copied to clipboard.', 'success', 'Copied');
    else toast('Clipboard access is unavailable in this browser.', 'warning', 'Copy failed');
    return ok;
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="page-title">AI Assistant</h2>
            <DemoBadge label="Demo mode" />
          </div>
          <p className="page-subtitle">
            Ask about your findings, previous mistakes or fixes that worked. Answers are scripted demonstrations, not a live model.
          </p>
        </div>
        <Button icon={Plus} onClick={newConversation}>
          New conversation
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-4 items-start">
        {/* Conversation list */}
        <Card className="overflow-hidden lg:sticky lg:top-20">
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-700">Conversations</p>
            <span className="text-[11px] text-slate-400">{conversations.length}</span>
          </div>
          <div className="max-h-[420px] overflow-y-auto scroll-slim p-2">
            {conversations.length === 0 ? (
              <p className="text-xs text-slate-500 px-2 py-4 leading-5">
                No conversations yet. Start one to see how the demo assistant responds.
              </p>
            ) : (
              <ul className="space-y-1">
                {conversations.map((conversation) => {
                  const isActive = active?.id === conversation.id;
                  const last = conversation.messages[conversation.messages.length - 1];
                  return (
                    <li key={conversation.id} className="group relative">
                      <button
                        type="button"
                        onClick={() => setActiveId(conversation.id)}
                        className={cn(
                          'w-full text-left rounded-lg px-3 py-2.5 pr-8 transition-colors',
                          isActive ? 'bg-blue-50' : 'hover:bg-slate-50'
                        )}
                      >
                        <p className={cn('text-[13px] font-medium truncate leading-5', isActive ? 'text-blue-700' : 'text-slate-800')}>
                          {conversation.title}
                        </p>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {last ? (last.role === 'user' ? 'You: ' : 'AI: ') + last.content.replace(/[*`#]/g, '').slice(0, 52) : 'Empty'}
                        </p>
                      </button>
                      <button
                        type="button"
                        aria-label="Delete conversation"
                        onClick={() => deleteConversation(conversation.id)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-6 w-6 rounded-md text-slate-300 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 focus:opacity-100 flex items-center justify-center transition-opacity"
                      >
                        <Trash2 size={12} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Card>

        {/* Chat area */}
        <Card className="overflow-hidden flex flex-col min-h-[560px] max-h-[calc(100vh-220px)]">
          {/* Chat header */}
          <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-100 bg-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                <Bot size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{active?.title || 'New conversation'}</p>
                <p className="text-[11px] text-slate-400">SafeCode Assistant · scripted demo replies</p>
              </div>
            </div>
            <Badge variant="blue">
              <Sparkles size={10} className="mr-1" />
              Demo
            </Badge>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto scroll-slim px-4 sm:px-5 py-5 space-y-4 bg-slate-50/50">
            {!active || active.messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4">
                <span className="h-12 w-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
                  <Bot size={22} />
                </span>
                <h3 className="text-sm font-semibold text-slate-900 mt-4">Ask SafeCode Assistant</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-md leading-5">
                  Questions are answered from the demo workspace: findings, memories and review history are all local sample data.
                </p>
                <div className="flex flex-wrap justify-center gap-2 mt-4 max-w-lg">
                  {ASSISTANT_SUGGESTIONS.slice(0, 4).map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => send(suggestion)}
                      className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-blue-300 hover:text-blue-700 transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              active.messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onCopy={() => copyMessage(message.content)}
                  profileName={profile.name}
                />
              ))
            )}

            {activeThinking ? (
              <div className="flex items-start gap-3 animate-fade-in">
                <span className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                  <Bot size={16} />
                </span>
                <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-blue-500" />
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-blue-500" />
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-blue-500" />
                    <span className="text-[11px] text-slate-400 ml-1.5">reviewing memory…</span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Composer */}
          <div className="border-t border-slate-100 px-4 sm:px-5 py-4 bg-white">
            <div className="flex gap-2 items-end">
              <textarea
                ref={inputRef}
                className="textarea min-h-[44px] max-h-32 resize-none"
                rows={1}
                placeholder="Ask about findings, past mistakes or fixes…  (Enter to send)"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    send(draft);
                  }
                }}
              />
              <Button
                icon={Send}
                onClick={() => send(draft)}
                loading={Boolean(thinkingId)}
                disabled={!draft.trim() || Boolean(thinkingId)}
                className="h-[44px]"
              >
                Send
              </Button>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {ASSISTANT_SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  disabled={Boolean(thinkingId)}
                  className="rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-500 hover:border-blue-300 hover:text-blue-700 transition-colors disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <p className="text-[10px] text-slate-400 mt-2.5">
              Demo mode · replies are pre-scripted demonstrations. No external AI model or API is contacted.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

function MessageBubble({ message, onCopy, profileName }) {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const handleCopy = async () => {
    const ok = await onCopy();
    if (!ok) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  if (isUser) {
    return (
      <div className="flex items-start justify-end gap-3 animate-slide-in-right">
        <div className="max-w-[85%] sm:max-w-[75%]">
          <div className="rounded-2xl rounded-tr-sm bg-blue-600 text-white px-4 py-3 text-[13px] leading-6 whitespace-pre-wrap break-words">
            {message.content}
          </div>
          <p className="text-[10px] text-slate-400 text-right mt-1">
            {profileName} · {formatTime(message.ts)}
          </p>
        </div>
        <span className="h-8 w-8 rounded-lg bg-slate-200 text-slate-600 flex items-center justify-center shrink-0">
          <User size={15} />
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3 animate-fade-in">
      <span className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
        <Bot size={16} />
      </span>
      <div className="max-w-[92%] sm:max-w-[82%] min-w-0">
        <div className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3 shadow-card">
          <div className="text-[13px] text-slate-700 leading-6 break-words [&_pre]:overflow-x-auto [&_p]:my-1.5 [&_ul]:my-1.5 [&_ol]:my-1.5">
            {renderMessageContent(message.content)}
          </div>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <p className="text-[10px] text-slate-400">
            SafeCode Assistant · {formatTime(message.ts)}
          </p>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
          >
            {copied ? <Check size={10} /> : <Copy size={10} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
    </div>
  );
}
