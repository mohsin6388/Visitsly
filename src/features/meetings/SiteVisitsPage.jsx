import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  MapPin,
  Trash2,
  CalendarClock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MessageSquare,
  CalendarDays,
} from "lucide-react";
import ChatPopup from "../../components/ChatPopup.jsx";
import { meetingApi } from "../../api/meetingApi.js";
import ScheduleVisitModal from "./ScheduleVisitModal.jsx";
import { confirmDialog } from "../../components/ui/index.jsx";

const STATUSES = [
  "scheduled",
  "visited",
  "not_visited",
  "rescheduled",
  "cancelled",
];
const STATUS_LABEL = {
  scheduled: "Scheduled",
  visited: "Visited",
  not_visited: "No-show",
  rescheduled: "Rescheduled",
  cancelled: "Cancelled",
};

const STATUS_COLORS = {
  scheduled: "bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300",
  visited:
    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  not_visited:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
  rescheduled:
    "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  cancelled: "bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
};

const WHEN_TABS = [
  { key: "today", label: "Today" },
  { key: "upcoming", label: "Upcoming" },
  { key: "past", label: "Past" },
];

export default function SiteVisitsPage() {
  const [chat, setChat] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [status, setStatus] = useState("");
  const [when, setWhen] = useState("upcoming");
  const [source, setSource] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState({
    total: 0,
    scheduled: 0,
    visited: 0,
    notVisited: 0,
    rescheduled: 0,
    cancelled: 0,
  });
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 1,
  });

  const fetchList = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await meetingApi.list({
        ...(status ? { status } : {}),
        ...(when ? { when } : {}),
        ...(source ? { source } : {}),
        page,
        limit: 50,
      });
      setMeetings(res.data.meetings || []);
      setSummary(
        res.data.summary || {
          total: 0,
          scheduled: 0,
          visited: 0,
          notVisited: 0,
          rescheduled: 0,
          cancelled: 0,
        },
      );
      setPagination(res.data.pagination || { page, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err?.response?.data?.message || "Could not load site visits");
    } finally {
      setLoading(false);
    }
  }, [status, when, source, page]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleStatusChange = async (id, newStatus) => {
    setError("");
    try {
      await meetingApi.update(id, { status: newStatus });
      await fetchList();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not update visit");
    }
  };

  const handleDelete = async (id) => {
    if (
      !(await confirmDialog({
        title: "Delete site visit?",
        message: "This cannot be undone.",
        confirmLabel: "Delete",
        cancelLabel: "Cancel",
        danger: true,
      }))
    )
      return;
    setError("");
    try {
      await meetingApi.remove(id);
      await fetchList();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not delete visit");
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-white">
            Site Visits
          </h1>
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
            All booked visits — from WhatsApp chats or added by you.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={16} /> Add visit
        </button>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          [
            "Today",
            summary.today,
            CalendarDays,
            "bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300",
          ],
          [
            "Upcoming",
            summary.upcoming,
            CalendarClock,
            "bg-sky-50 text-sky-600 dark:bg-sky-900/30 dark:text-sky-300",
          ],
          [
            "Visited",
            summary.visited,
            CheckCircle2,
            "bg-green-50 text-green-600 dark:bg-green-900/30 dark:text-green-300",
          ],
          [
            "No-show",
            summary.notVisited,
            AlertCircle,
            "bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-300",
          ],
        ].map(([label, value, Icon, tone]) => (
          <div key={label} className="card !p-3">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}
              >
                <Icon size={16} />
              </span>
              <div>
                <p className="text-[11px] text-ink-500 dark:text-ink-400">
                  {label}
                </p>
                <p className="text-lg font-bold text-ink-900 dark:text-white">
                  {Number(value || 0).toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="When" className="flex flex-wrap gap-1">
          {WHEN_TABS.map((tab) => (
            <button
              key={tab.key || "all"}
              role="tab"
              aria-selected={when === tab.key}
              onClick={() => {
                setWhen(tab.key);
                setPage(1);
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-medium ${when === tab.key ? "bg-brand-600 text-white" : "bg-ink-100 text-ink-600 dark:bg-ink-800 dark:text-ink-300"}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card mt-4 divide-y divide-ink-50 p-0 dark:divide-ink-800">
        {loading && (
          <div className="p-6 text-center text-sm text-ink-400">
            <Loader2 className="mx-auto animate-spin" size={22} />
            <p className="mt-2">Loading site visits…</p>
          </div>
        )}
        {!loading && meetings.length === 0 && (
          <p className="p-6 text-center text-sm text-ink-400">
            No site visits here yet.
          </p>
        )}
        {meetings.map((m) => (
          <div
            key={m._id}
            className="flex items-center justify-between gap-3 p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium text-ink-900 dark:text-white">
                  {m.leadId?.name ||
                    m.leadSnapshot?.name ||
                    (m.leadRemoved ? "Removed contact" : "Lead")}
                </span>
                {m.leadRemoved && (
                  <span
                    className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-900/30 dark:text-amber-200"
                    title="This contact was deleted from your uploaded data"
                  >
                    Removed from contacts
                  </span>
                )}
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${STATUS_COLORS[m.status]}`}
                >
                  {STATUS_LABEL[m.status] || m.status}
                </span>
                {m.confirmation?.status === "confirmed" && (
                  <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                    Coming ✓
                  </span>
                )}
                {m.confirmation?.status === "confirmed" &&
                  m.confirmation?.confirmedVia === "call" && (
                    <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                      Confirmed by AI call
                    </span>
                  )}
                {m.confirmation?.status === "confirmed" &&
                  m.confirmation?.confirmedVia === "whatsapp" && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                      Confirmed on WhatsApp
                    </span>
                  )}
                {m.confirmation?.reminderCallAt && (
                  <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-700">
                    Reminder call made
                  </span>
                )}
                {m.confirmation?.status === "declined" && (
                  <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                    Not coming
                  </span>
                )}
                {m.confirmation?.status === "pending" && (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                    Awaiting reply
                  </span>
                )}
                {m.source === "whatsapp_ai" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                    Booked via chat
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-400">
                {[
                  m.leadId?.phone || m.leadSnapshot?.phone,
                  m.leadId?.email || m.leadSnapshot?.email,
                ]
                  .filter(Boolean)
                  .join(" · ") || "No phone/email"}{" "}
                · {m.preferredDate} at {m.preferredTime}
              </p>
              {m.propertyId && (
                <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-500 dark:text-ink-400">
                  <MapPin size={11} /> {m.propertyId.projectName}
                </p>
              )}
              {m.notes && (
                <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">
                  {m.notes}
                </p>
              )}
              {m.chatSummary && (
                <p className="mt-1 max-w-2xl text-xs leading-5 text-ink-500 dark:text-ink-400">
                  {m.chatSummary}
                </p>
              )}
            </div>

            <div className="flex flex-shrink-0 items-center gap-2">
              {m.conversationId && !m.leadRemoved && (
                <button
                  onClick={() => setChat(m)}
                  className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-100 dark:bg-brand-900/30 dark:text-brand-200"
                >
                  <MessageSquare size={13} /> Chat
                </button>
              )}
              <select
                aria-label="Visit status"
                value={m.status}
                onChange={(e) => handleStatusChange(m._id, e.target.value)}
                className="rounded-lg border border-ink-200 px-2 py-1 text-xs dark:border-ink-700 dark:bg-ink-800 dark:text-white"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
              <button
                onClick={() => handleDelete(m._id)}
                className="rounded-lg p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {pagination.total > 0 && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-ink-100 bg-white px-4 py-3 dark:border-ink-800 dark:bg-ink-900">
          <p className="text-xs text-ink-500 dark:text-ink-400">
            Showing {(pagination.page - 1) * 50 + 1}–
            {Math.min(pagination.page * 50, pagination.total)} of{" "}
            {pagination.total} visits
          </p>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-lg border border-ink-200 px-3 py-2 text-xs disabled:opacity-40 dark:border-ink-700"
            >
              Previous
            </button>
            <span className="text-xs text-ink-500 dark:text-ink-400">
              Page {pagination.page || 1} of {pagination.totalPages || 1}
            </span>
            <button
              disabled={page >= (pagination.totalPages || 1) || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-ink-200 px-3 py-2 text-xs disabled:opacity-40 dark:border-ink-700"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {chat && (
        <ChatPopup
          conversationId={chat.conversationId}
          leadId={chat.leadId?._id}
          name={chat.leadId?.name || chat.leadSnapshot?.name}
          onClose={() => setChat(null)}
        />
      )}
      {showModal && (
        <ScheduleVisitModal
          onClose={() => setShowModal(false)}
          onSaved={fetchList}
        />
      )}
    </div>
  );
}
