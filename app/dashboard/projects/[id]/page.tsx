
"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  ArrowLeft, Edit, Trash2, CheckSquare, FileText, Calendar,
  Clock, Receipt, Briefcase, Plus, ExternalLink
} from "lucide-react";
import { PageLoading } from "@/components/ui/states";
import { formatDate } from "@/lib/utils";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "tasks", label: "Tasks" },
  { id: "documents", label: "Documents" },
  { id: "time", label: "Time" },
  { id: "proposals", label: "Proposals" },
  { id: "invoices", label: "Invoices" },
];

const money = (amount: number, currency = "USD") => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  } catch {
    return `${currency || "USD"} ${Number(amount || 0).toLocaleString()}`;
  }
};

export default function ProjectDetailsPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const requestedTab = searchParams.get("tab") || "overview";
  const activeTab = tabs.some((tab) => tab.id === requestedTab)
    ? requestedTab
    : "overview";

  const [project, setProject] = useState<any>(null);
  const [client, setClient] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [timeEntries, setTimeEntries] = useState<any[]>([]);
  const [proposals, setProposals] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [timezone, setTimezone] = useState("UTC");
  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editStatus, setEditStatus] = useState("");
  const [editPriority, setEditPriority] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const fetchProjectData = useCallback(async () => {
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data: prefs } = await supabase
      .from("user_preferences")
      .select("timezone, date_format")
      .single();

    if (prefs) {
      setTimezone(prefs.timezone || "UTC");
      setDateFormat(prefs.date_format || "DD/MM/YYYY");
    }

    const { data: proj, error } = await supabase
      .from("projects")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !proj) {
      toast.error("Project not found or access denied.");
      router.push("/dashboard/projects");
      setLoading(false);
      return;
    }

    setProject(proj);
    setEditName(proj.name || "");
    setEditDesc(proj.description || "");
    setEditStatus(proj.status || "planning");
    setEditPriority(proj.priority || "medium");

    const [
      clientRes, taskRes, documentRes, timeRes, proposalRes, invoiceRes
    ] = await Promise.all([
      proj.client_id
        ? supabase.from("clients").select("id, name, company_name, status")
            .eq("id", proj.client_id).maybeSingle()
        : Promise.resolve({ data: null }),
      supabase.from("tasks").select("*").eq("project_id", id)
        .order("created_at", { ascending: false }),
      supabase.from("documents").select("*").eq("project_id", id)
        .order("updated_at", { ascending: false }),
      supabase.from("time_entries").select("*").eq("project_id", id)
        .order("start_time", { ascending: false }),
      supabase.from("proposals").select("*").eq("project_id", id)
        .order("created_at", { ascending: false }),
      supabase.from("invoices").select("*").eq("project_id", id)
        .order("created_at", { ascending: false }),
    ]);

    setClient(clientRes.data || null);
    setTasks(taskRes.data || []);
    setDocuments(documentRes.data || []);
    setTimeEntries(timeRes.data || []);
    setProposals(proposalRes.data || []);
    setInvoices(invoiceRes.data || []);
    setLoading(false);
  }, [id, router, supabase]);

  useEffect(() => {
    fetchProjectData();
  }, [fetchProjectData]);

  const changeTab = (tab: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (tab === "overview") params.delete("tab");
    else params.set("tab", tab);

    const query = params.toString();
    router.push(query ? `?${query}` : window.location.pathname, {
      scroll: false,
    });
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const { error } = await supabase.from("projects").update({
      name: editName,
      description: editDesc,
      status: editStatus,
      priority: editPriority,
    }).eq("id", id);

    if (error) {
      toast.error("Failed to update project.");
    } else {
      toast.success("Project updated successfully.");
      setIsEditOpen(false);
      await fetchProjectData();
    }

    setIsSaving(false);
  };

  const handleDelete = async () => {
    if (!confirm(
      "Are you sure you want to delete this project? Associated tasks and documents will be unlinked, but not deleted."
    )) return;

    const { error } = await supabase.from("projects").delete().eq("id", id);

    if (error) toast.error("Failed to delete project.");
    else {
      toast.success("Project deleted.");
      router.push("/dashboard/projects");
    }
  };

  const getStatusColor = (status: string) => {
    if (status === "active") return "bg-[#00D4FF]/10 text-[#00D4FF] border-[#00D4FF]/30";
    if (status === "planning") return "bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30";
    if (status === "completed") return "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30";
    return "bg-[#27344B] text-[#C7D0E0] border-[#27344B]";
  };

  if (loading) return <PageLoading />;
  if (!project) return null;

  const completedTasks = tasks.filter((task) => task.status === "completed").length;
  const progress = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  const totalSeconds = timeEntries.reduce(
    (sum, entry) => sum + Number(entry.duration_seconds || 0), 0
  );
  const totalHours = Math.floor(totalSeconds / 3600);
  const totalMinutes = Math.floor((totalSeconds % 3600) / 60);

  const invoicedTotal = invoices.reduce(
    (sum, invoice) => sum + Number(invoice.total_amount || 0), 0
  );

  const countFor = (tab: string) => {
    const counts: Record<string, number> = {
      tasks: tasks.length,
      documents: documents.length,
      time: timeEntries.length,
      proposals: proposals.length,
      invoices: invoices.length,
    };
    return counts[tab] ?? 0;
  };

  const quickLinks: Record<string, string> = {
    tasks: `/dashboard/tasks?projectId=${id}`,
    documents: `/dashboard/documents?projectId=${id}`,
    time: `/dashboard/time-tracker?projectId=${id}`,
    proposals: `/dashboard/proposals?projectId=${id}`,
    invoices: `/dashboard/invoices?projectId=${id}`,
  };

  const emptyMessages: Record<string, string> = {
    tasks: "No tasks are linked to this project yet.",
    documents: "No documents are linked to this project yet.",
    time: "No time entries have been recorded for this project.",
    proposals: "No proposals are linked to this project yet.",
    invoices: "No invoices are linked to this project yet.",
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 animate-in fade-in duration-500">

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Link
          href="/dashboard/projects"
          className="text-sm text-[#64748B] hover:text-white flex items-center gap-2"
        >
          <ArrowLeft size={16} /> Back to Projects
        </Link>

        <div className="flex gap-2">
          <Button
            onClick={() => setIsEditOpen(true)}
            variant="outline"
            className="border-[#27344B] text-white hover:bg-[#111A2E]"
          >
            <Edit size={16} className="mr-2" /> Edit Project
          </Button>
          <Button
            onClick={handleDelete}
            variant="outline"
            className="border-[#EF4444]/30 text-[#EF4444] hover:bg-[#EF4444]/10"
          >
            <Trash2 size={16} className="mr-2" /> Delete
          </Button>
        </div>
      </div>

      <section className="bg-[#111A2E] border border-[#27344B] p-6 sm:p-8 rounded-2xl">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <Badge variant="outline" className={`text-[10px] uppercase ${getStatusColor(project.status)}`}>
            {project.status === "on_hold" ? "On Hold" : project.status}
          </Badge>
          <Badge
            variant="outline"
            className={`text-[10px] uppercase ${
              project.priority === "urgent"
                ? "text-[#EF4444] border-[#EF4444]"
                : project.priority === "high"
                ? "text-[#F59E0B] border-[#F59E0B]"
                : "text-[#00D4FF] border-[#00D4FF]"
            }`}
          >
            {project.priority}
          </Badge>
          {project.category && (
            <span className="text-xs text-[#64748B] bg-[#0B1020] px-2 py-1 rounded-md border border-[#27344B]">
              {project.category}
            </span>
          )}
        </div>

        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start gap-5">
          <div className="min-w-0">
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
              {project.name}
            </h1>
            <p className="text-[#C7D0E0] max-w-3xl leading-relaxed whitespace-pre-wrap">
              {project.description || "No description provided."}
            </p>
          </div>

          {client && (
            <Link
              href={`/dashboard/clients/${client.id}`}
              className="shrink-0 inline-flex items-center gap-2 bg-[#0B1020] border border-[#27344B] rounded-lg px-3 py-2 text-sm text-[#C7D0E0] hover:border-primary/50 hover:text-white"
            >
              <Briefcase size={15} />
              {client.company_name || client.name}
              <ExternalLink size={13} />
            </Link>
          )}
        </div>

        <div className="flex flex-wrap gap-6 mt-7 pt-5 border-t border-[#27344B]">
          {project.start_date && (
            <div className="flex items-center gap-2 text-sm text-[#64748B]">
              <Calendar size={16} />
              Start: {formatDate(project.start_date, timezone, dateFormat)}
            </div>
          )}
          {project.target_date && (
            <div className="flex items-center gap-2 text-sm text-[#64748B]">
              <Clock size={16} />
              Target: {formatDate(project.target_date, timezone, dateFormat)}
            </div>
          )}
        </div>
      </section>

      <nav className="sticky top-0 z-20 -mx-1 px-1 bg-[#0B1020]/95 backdrop-blur border-b border-[#27344B]">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => changeTab(tab.id)}
              className={`shrink-0 px-4 py-3 text-sm border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-primary text-white font-semibold"
                  : "border-transparent text-[#64748B] hover:text-white"
              }`}
            >
              {tab.label}
              {tab.id !== "overview" && (
                <span className="ml-2 text-[11px] text-[#64748B]">
                  {countFor(tab.id)}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-[#111A2E] border border-[#27344B] rounded-xl p-4">
              <p className="text-xs text-[#64748B] mb-2">Task progress</p>
              <p className="text-2xl font-bold text-white">{progress}%</p>
              <p className="text-xs text-[#64748B] mt-1">{completedTasks} of {tasks.length} completed</p>
            </div>
            <div className="bg-[#111A2E] border border-[#27344B] rounded-xl p-4">
              <p className="text-xs text-[#64748B] mb-2">Time logged</p>
              <p className="text-2xl font-bold text-white">{totalHours}h {totalMinutes}m</p>
              <p className="text-xs text-[#64748B] mt-1">{timeEntries.length} entries</p>
            </div>
            <div className="bg-[#111A2E] border border-[#27344B] rounded-xl p-4">
              <p className="text-xs text-[#64748B] mb-2">Proposals</p>
              <p className="text-2xl font-bold text-white">{proposals.length}</p>
              <p className="text-xs text-[#64748B] mt-1">Linked proposals</p>
            </div>
            <div className="bg-[#111A2E] border border-[#27344B] rounded-xl p-4">
              <p className="text-xs text-[#64748B] mb-2">Invoiced</p>
              <p className="text-xl font-bold text-white">{money(invoicedTotal, invoices[0]?.currency || "USD")}</p>
              <p className="text-xs text-[#64748B] mt-1">{invoices.length} invoices</p>
            </div>
          </div>

          <div className="bg-[#111A2E] border border-[#27344B] rounded-2xl p-6">
            <div className="flex justify-between items-center mb-3">
              <h2 className="font-bold text-white">Project Progress</h2>
              <span className="text-sm text-primary font-semibold">{progress}%</span>
            </div>
            <div className="w-full bg-[#0B1020] rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-klyvor-gradient h-full rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-[#64748B] mt-3">
              {tasks.length === 0
                ? "Add project tasks to begin tracking progress."
                : `${completedTasks} completed · ${tasks.length - completedTasks} remaining`}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { id: "tasks", title: "Tasks", icon: CheckSquare, detail: `${tasks.length} linked tasks` },
              { id: "documents", title: "Documents", icon: FileText, detail: `${documents.length} linked documents` },
              { id: "time", title: "Time", icon: Clock, detail: `${timeEntries.length} time entries` },
              { id: "invoices", title: "Invoices", icon: Receipt, detail: `${invoices.length} linked invoices` },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => changeTab(item.id)}
                  className="text-left bg-[#111A2E] border border-[#27344B] rounded-xl p-5 hover:border-primary/50 transition-colors"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <Icon size={18} className="text-primary" />
                      <span className="font-semibold text-white">{item.title}</span>
                    </div>
                    <span className="text-xs text-[#64748B]">{item.detail}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {activeTab !== "overview" && (
        <section className="bg-[#111A2E] border border-[#27344B] rounded-2xl p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-xl font-bold text-white capitalize">{activeTab}</h2>
              <p className="text-sm text-[#64748B] mt-1">
                {countFor(activeTab)} linked {activeTab === "time" ? "entries" : activeTab}
              </p>
            </div>
            <Link href={quickLinks[activeTab]}>
              <Button className="bg-klyvor-gradient text-white">
                <Plus size={16} className="mr-2" />
                Open {activeTab === "time" ? "Time Tracker" : activeTab === "documents" ? "Documents" : activeTab}
              </Button>
            </Link>
          </div>

          {activeTab === "tasks" && (
            <div className="space-y-2">
              {tasks.length === 0 ? <p className="text-sm text-[#64748B] py-8 text-center">{emptyMessages.tasks}</p> :
                tasks.map((task) => (
                  <div key={task.id} className="bg-[#0B1020] border border-[#27344B] rounded-lg p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`text-sm font-medium ${task.status === "completed" ? "line-through text-[#64748B]" : "text-white"}`}>{task.title}</p>
                      {task.due_date && <p className="text-xs text-[#64748B] mt-1">Due {formatDate(task.due_date, timezone, dateFormat)}</p>}
                    </div>
                    <Badge variant="outline" className="shrink-0 text-[10px]">{String(task.status || "todo").replace("_", " ")}</Badge>
                  </div>
                ))}
            </div>
          )}

          {activeTab === "documents" && (
            <div className="space-y-2">
              {documents.length === 0 ? <p className="text-sm text-[#64748B] py-8 text-center">{emptyMessages.documents}</p> :
                documents.map((doc) => (
                  <div key={doc.id} className="bg-[#0B1020] border border-[#27344B] rounded-lg p-4 flex items-center gap-3">
                    <FileText size={17} className="text-primary shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm text-white truncate">{doc.title || "Untitled Document"}</p>
                      <p className="text-xs text-[#64748B]">Updated {formatDate(doc.updated_at, timezone, dateFormat)}</p>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {activeTab === "time" && (
            <div className="space-y-2">
              {timeEntries.length === 0 ? <p className="text-sm text-[#64748B] py-8 text-center">{emptyMessages.time}</p> :
                timeEntries.map((entry) => {
                  const seconds = Number(entry.duration_seconds || 0);
                  const h = Math.floor(seconds / 3600);
                  const m = Math.floor((seconds % 3600) / 60);
                  return (
                    <div key={entry.id} className="bg-[#0B1020] border border-[#27344B] rounded-lg p-4 flex justify-between items-center gap-3">
                      <div className="min-w-0">
                        <p className="text-sm text-white truncate">{entry.description || "Time entry"}</p>
                        <p className="text-xs text-[#64748B]">{entry.start_time ? formatDate(entry.start_time, timezone, dateFormat) : ""}</p>
                      </div>
                      <span className="text-sm font-semibold text-primary shrink-0">{h}h {m}m</span>
                    </div>
                  );
                })}
            </div>
          )}

          {activeTab === "proposals" && (
  <div className="space-y-2">
    {proposals.length === 0 ? (
      <p className="text-sm text-[#64748B] py-8 text-center">
        {emptyMessages.proposals}
      </p>
    ) : (
      proposals.map((proposal) => {
        const accepted = ["accepted", "approved"].includes(
          String(proposal.status || "").toLowerCase()
        );

        return (
          <div
            key={proposal.id}
            className="bg-[#0B1020] border border-[#27344B] rounded-lg p-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3"
          >
            <div className="min-w-0">
              <p className="text-sm text-white truncate">
                {proposal.title || "Untitled Proposal"}
              </p>
              <p className="text-xs text-[#64748B] mt-1">
                {String(proposal.status || "draft")
                  .replace(/[_-]+/g, " ")
                  .replace(/\b\w/g, (char: string) => char.toUpperCase())}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-white">
                {money(proposal.total_amount, proposal.currency)}
              </span>

              {accepted && (
                <Link
                  href={`/dashboard/invoices?projectId=${id}&proposalId=${proposal.id}`}
                >
                  <Button
                    size="sm"
                    className="bg-klyvor-gradient text-white"
                  >
                    <Plus size={14} className="mr-1" />
                    Create Invoice
                  </Button>
                </Link>
              )}
            </div>
          </div>
        );
      })
    )}
  </div>
)}

          {activeTab === "invoices" && (
            <div className="space-y-2">
              {invoices.length === 0 ? <p className="text-sm text-[#64748B] py-8 text-center">{emptyMessages.invoices}</p> :
                invoices.map((invoice) => (
                  <div key={invoice.id} className="bg-[#0B1020] border border-[#27344B] rounded-lg p-4 flex justify-between items-center gap-3">
                    <div className="min-w-0">
                      <p className="text-sm text-white truncate">{invoice.invoice_number || "Invoice"}</p>
                      <p className="text-xs text-[#64748B] mt-1">{invoice.status || "Draft"}</p>
                    </div>
                    <span className="text-sm text-white shrink-0">{money(invoice.total_amount, invoice.currency)}</span>
                  </div>
                ))}
            </div>
          )}
        </section>
      )}

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-[#0B1020] border-[#27344B] text-white sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Project</DialogTitle>
            <DialogDescription className="text-[#C7D0E0]">
              Update the details for this project.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpdate} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Project Name</Label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} required className="bg-[#111A2E] border-[#27344B] text-white" />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="bg-[#111A2E] border-[#27344B] text-white resize-none h-24" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={editStatus} onValueChange={(value) => setEditStatus(value as string)}>
                  <SelectTrigger className="bg-[#111A2E] border-[#27344B] text-white"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#111A2E] border-[#27344B] text-white">
                    <SelectItem value="planning">Planning</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="on_hold">On Hold</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={editPriority} onValueChange={(value) => setEditPriority(value as string)}>
                  <SelectTrigger className="bg-[#111A2E] border-[#27344B] text-white"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#111A2E] border-[#27344B] text-white">
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="ghost" onClick={() => setIsEditOpen(false)} className="text-[#C7D0E0] hover:text-white">Cancel</Button>
              <Button type="submit" disabled={isSaving} className="bg-klyvor-gradient text-white">
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
