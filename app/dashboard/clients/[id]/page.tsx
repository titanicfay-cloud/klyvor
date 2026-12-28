
"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
  DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  ArrowLeft, Edit, Trash2, Building2, User, Mail, Phone, Globe,
  FolderKanban, FileText, Receipt, Activity, StickyNote,
  ExternalLink, Briefcase, Loader2, CalendarDays, ArrowUpRight,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "projects", label: "Projects" },
  { id: "proposals", label: "Proposals" },
  { id: "invoices", label: "Invoices" },
  { id: "notes", label: "Notes & Activity" },
];

const readableStatus = (value: string | null | undefined) => {
  if (!value) return "Not specified";

  const labels: Record<string, string> = {
    active: "Active",
    prospect: "Prospect",
    inactive: "Inactive",
    planning: "Planning",
    in_progress: "In Progress",
    completed: "Completed",
    on_hold: "On Hold",
    cancelled: "Cancelled",
    canceled: "Cancelled",
    draft: "Draft",
    sent: "Sent",
    paid: "Paid",
    overdue: "Overdue",
    accepted: "Accepted",
    rejected: "Rejected",
    pending: "Pending",
    approved: "Approved",
    declined: "Declined",
    viewed: "Viewed",
    expired: "Expired",
  };

  return labels[value.toLowerCase()] ||
    value.replace(/[_-]+/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
};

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

const statusStyle = (status: string) => {
  const value = status?.toLowerCase();

  if (["active", "completed", "paid", "accepted", "approved"].includes(value)) {
    return "text-[#22C55E] border-[#22C55E]/30 bg-[#22C55E]/10";
  }

  if (["prospect", "sent", "in_progress", "viewed"].includes(value)) {
    return "text-[#00D4FF] border-[#00D4FF]/30 bg-[#00D4FF]/10";
  }

  if (["overdue", "rejected", "declined", "cancelled", "canceled", "inactive"].includes(value)) {
    return "text-[#EF4444] border-[#EF4444]/30 bg-[#EF4444]/10";
  }

  return "text-[#F59E0B] border-[#F59E0B]/30 bg-[#F59E0B]/10";
};

export default function ClientDetailsPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const requestedTab = searchParams.get("tab") || "overview";
  const activeTab = tabs.some((tab) => tab.id === requestedTab)
    ? requestedTab
    : "overview";

  const [client, setClient] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [proposals, setProposals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editCompany, setEditCompany] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editStatus, setEditStatus] = useState("prospect");
  const [editNotes, setEditNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const fetchClientData = useCallback(async () => {
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      router.push("/login");
      return;
    }

    const { data: clientData, error } = await supabase
      .from("clients")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (error || !clientData) {
      toast.error("Client not found.");
      router.push("/dashboard/clients");
      setLoading(false);
      return;
    }

    setClient(clientData);
    setEditName(clientData.name || "");
    setEditCompany(clientData.company_name || "");
    setEditEmail(clientData.email || "");
    setEditPhone(clientData.phone || "");
    setEditStatus(clientData.status || "prospect");
    setEditNotes(clientData.notes || "");

    const [projectRes, invoiceRes, proposalRes] = await Promise.all([
      supabase
        .from("projects")
        .select("id, name, status, target_date, created_at")
        .eq("client_id", id)
        .order("created_at", { ascending: false }),

      supabase
        .from("invoices")
        .select("id, invoice_number, status, total_amount, currency, issue_date, created_at")
        .eq("client_id", id)
        .order("created_at", { ascending: false }),

      supabase
        .from("proposals")
        .select("id, title, status, total_amount, currency, created_at")
        .eq("client_id", id)
        .order("created_at", { ascending: false }),
    ]);

    if (projectRes.error || invoiceRes.error || proposalRes.error) {
      toast.error("Some client records could not be loaded.");
    }

    setProjects(projectRes.data || []);
    setInvoices(invoiceRes.data || []);
    setProposals(proposalRes.data || []);
    setLoading(false);
  }, [id, router, supabase]);

  useEffect(() => {
    fetchClientData();
  }, [fetchClientData]);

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

    const { error } = await supabase
      .from("clients")
      .update({
        name: editName.trim(),
        company_name: editCompany.trim() || null,
        email: editEmail.trim() || null,
        phone: editPhone.trim() || null,
        status: editStatus,
        notes: editNotes.trim() || null,
      })
      .eq("id", id);

    if (error) {
      toast.error("Failed to update client.");
    } else {
      toast.success("Client updated.");
      setIsEditOpen(false);
      await fetchClientData();
    }

    setIsSaving(false);
  };

  const handleDelete = async () => {
    if (!confirm(
      "Are you sure you want to delete this client? Associated projects will not be deleted, but will become unassigned."
    )) return;

    const { error } = await supabase
      .from("clients")
      .delete()
      .eq("id", id);

    if (error) {
      toast.error("Failed to delete client.");
    } else {
      toast.success("Client deleted.");
      router.push("/dashboard/clients");
    }
  };

  const outstandingInvoices = invoices.filter(
    (invoice) => invoice.status?.toLowerCase() !== "paid"
  );

  const activeProjects = projects.filter(
    (project) => !["completed", "cancelled", "canceled"].includes(
      project.status?.toLowerCase()
    )
  );

  const activityItems = [
    ...projects.map((item) => ({
      id: `project-${item.id}`,
      title: "Project added",
      detail: item.name,
      date: item.created_at,
      icon: FolderKanban,
      href: `/dashboard/projects/${item.id}`,
    })),
    ...invoices.map((item) => ({
      id: `invoice-${item.id}`,
      title: "Invoice created",
      detail: item.invoice_number || "Invoice",
      date: item.created_at,
      icon: Receipt,
      href: "/dashboard/invoices",
    })),
    ...proposals.map((item) => ({
      id: `proposal-${item.id}`,
      title: "Proposal created",
      detail: item.title || "Proposal",
      date: item.created_at,
      icon: FileText,
      href: "/dashboard/proposals",
    })),
  ]
    .filter((item) => item.date)
    .sort((a, b) =>
      new Date(b.date).getTime() - new Date(a.date).getTime()
    )
    .slice(0, 8);

  if (loading) {
    return (
      <div className="p-8 text-white flex items-center gap-2">
        <Loader2 className="animate-spin" /> Loading client...
      </div>
    );
  }

  if (!client) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-20 animate-in fade-in duration-500">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Link
          href="/dashboard/clients"
          className="text-sm text-[#64748B] hover:text-white flex items-center gap-2"
        >
          <ArrowLeft size={16} /> Back to Clients
        </Link>

        <div className="flex gap-2">
          <Button
            onClick={() => setIsEditOpen(true)}
            variant="outline"
            className="border-[#27344B] text-white hover:bg-[#111A2E]"
          >
            <Edit size={16} className="mr-2" /> Edit Client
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

      {/* Client identity */}
      <section className="bg-[#111A2E] border border-[#27344B] rounded-2xl p-5 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-16 h-16 shrink-0 rounded-2xl bg-[#0B1020] border border-[#27344B] flex items-center justify-center">
            {client.client_type === "business"
              ? <Building2 size={30} className="text-secondary" />
              : <User size={30} className="text-primary" />}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                {client.name}
              </h1>
              <Badge variant="outline" className={statusStyle(client.status)}>
                {readableStatus(client.status)}
              </Badge>
            </div>

            {client.company_name && (
              <p className="text-[#C7D0E0]">{client.company_name}</p>
            )}

            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-sm text-[#94A3B8]">
              {client.email && (
                <a href={`mailto:${client.email}`} className="inline-flex items-center gap-2 hover:text-primary">
                  <Mail size={14} /> {client.email}
                </a>
              )}
              {client.phone && (
                <span className="inline-flex items-center gap-2">
                  <Phone size={14} /> {client.phone}
                </span>
              )}
              {client.website && (
                <a
                  href={client.website.startsWith("http") ? client.website : `https://${client.website}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 hover:text-primary"
                >
                  <Globe size={14} /> Website <ExternalLink size={12} />
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <nav className="sticky top-0 z-20 bg-[#0B1020]/95 backdrop-blur border-b border-[#27344B]">
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide">
          {tabs.map((tab) => {
            const count =
              tab.id === "projects" ? projects.length :
              tab.id === "proposals" ? proposals.length :
              tab.id === "invoices" ? invoices.length : null;

            return (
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
                {count !== null && (
                  <span className="ml-2 text-[11px] text-[#64748B]">
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Overview */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-[#111A2E] border border-[#27344B] rounded-xl p-4">
              <FolderKanban size={18} className="text-primary mb-3" />
              <p className="text-xs text-[#64748B] mb-1">Active engagements</p>
              <p className="text-2xl font-bold text-white">{activeProjects.length}</p>
              <p className="text-xs text-[#64748B] mt-1">Ongoing projects</p>
            </div>

            <div className="bg-[#111A2E] border border-[#27344B] rounded-xl p-4">
              <Receipt size={18} className="text-primary mb-3" />
              <p className="text-xs text-[#64748B] mb-1">Outstanding invoices</p>
              <p className="text-2xl font-bold text-white">{outstandingInvoices.length}</p>
              <p className="text-xs text-[#64748B] mt-1">Awaiting payment</p>
            </div>

            <div className="bg-[#111A2E] border border-[#27344B] rounded-xl p-4">
              <FileText size={18} className="text-primary mb-3" />
              <p className="text-xs text-[#64748B] mb-1">Proposals</p>
              <p className="text-2xl font-bold text-white">{proposals.length}</p>
              <p className="text-xs text-[#64748B] mt-1">Linked proposals</p>
            </div>

            <div className="bg-[#111A2E] border border-[#27344B] rounded-xl p-4">
              <Activity size={18} className="text-primary mb-3" />
              <p className="text-xs text-[#64748B] mb-1">Relationship records</p>
              <p className="text-2xl font-bold text-white">
                {projects.length + invoices.length + proposals.length}
              </p>
              <p className="text-xs text-[#64748B] mt-1">Projects, invoices and proposals</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <button
              onClick={() => changeTab("projects")}
              className="text-left bg-[#111A2E] border border-[#27344B] rounded-xl p-5 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <FolderKanban size={19} className="text-primary" />
                  <span className="font-semibold text-white">Projects</span>
                </div>
                <ArrowUpRight size={17} className="text-[#64748B]" />
              </div>
              <p className="text-sm text-[#64748B]">
                {projects.length} linked {projects.length === 1 ? "project" : "projects"}
              </p>
            </button>

            <button
              onClick={() => changeTab("proposals")}
              className="text-left bg-[#111A2E] border border-[#27344B] rounded-xl p-5 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <FileText size={19} className="text-primary" />
                  <span className="font-semibold text-white">Proposals</span>
                </div>
                <ArrowUpRight size={17} className="text-[#64748B]" />
              </div>
              <p className="text-sm text-[#64748B]">
                {proposals.length} linked {proposals.length === 1 ? "proposal" : "proposals"}
              </p>
            </button>

            <button
              onClick={() => changeTab("invoices")}
              className="text-left bg-[#111A2E] border border-[#27344B] rounded-xl p-5 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <Receipt size={19} className="text-primary" />
                  <span className="font-semibold text-white">Invoices</span>
                </div>
                <ArrowUpRight size={17} className="text-[#64748B]" />
              </div>
              <p className="text-sm text-[#64748B]">
                {invoices.length} linked {invoices.length === 1 ? "invoice" : "invoices"}
              </p>
            </button>

            <button
              onClick={() => changeTab("notes")}
              className="text-left bg-[#111A2E] border border-[#27344B] rounded-xl p-5 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <StickyNote size={19} className="text-primary" />
                  <span className="font-semibold text-white">Notes & Activity</span>
                </div>
                <ArrowUpRight size={17} className="text-[#64748B]" />
              </div>
              <p className="text-sm text-[#64748B]">
                Client notes and recent relationship records
              </p>
            </button>
          </div>

          {client.notes && (
            <section className="bg-[#111A2E] border border-[#27344B] rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-semibold text-white">Client Notes</h2>
                <button
                  onClick={() => changeTab("notes")}
                  className="text-xs text-primary hover:text-white"
                >
                  View notes
                </button>
              </div>
              <p className="text-sm text-[#C7D0E0] whitespace-pre-wrap line-clamp-4">
                {client.notes}
              </p>
            </section>
          )}
        </div>
      )}

      {/* Projects */}
      {activeTab === "projects" && (
        <section className="bg-[#111A2E] border border-[#27344B] rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
            <div>
              <h2 className="text-xl font-bold text-white">Client Projects</h2>
              <p className="text-sm text-[#64748B] mt-1">
                Projects associated with this client.
              </p>
            </div>
            <Link href="/dashboard/projects">
              <Button className="bg-klyvor-gradient text-white">
                <FolderKanban size={16} className="mr-2" /> Open Projects
              </Button>
            </Link>
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-14 border border-dashed border-[#27344B] rounded-xl">
              <FolderKanban size={34} className="text-[#64748B] mx-auto mb-3" />
              <p className="text-white font-medium">No linked projects yet</p>
              <p className="text-sm text-[#64748B] mt-1">
                Projects assigned to this client will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/dashboard/projects/${project.id}`}
                  className="bg-[#0B1020] border border-[#27344B] rounded-xl p-4 hover:border-primary/50 transition-colors"
                >
                  <div className="flex justify-between items-start gap-3">
                    <h3 className="text-white font-semibold">{project.name}</h3>
                    <Badge variant="outline" className={statusStyle(project.status)}>
                      {readableStatus(project.status)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mt-5 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays size={13} />
                      {project.target_date
                        ? `Due ${formatDate(project.target_date, "UTC", "DD/MM/YYYY")}`
                        : "No deadline"}
                    </span>
                    <span className="text-primary inline-flex items-center gap-1">
                      Open <ArrowUpRight size={13} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Proposals */}
      {activeTab === "proposals" && (
        <section className="bg-[#111A2E] border border-[#27344B] rounded-2xl p-5 sm:p-6">
          <div className="flex justify-between items-center gap-3 mb-5">
            <div>
              <h2 className="text-xl font-bold text-white">Client Proposals</h2>
              <p className="text-sm text-[#64748B] mt-1">
                Proposals associated with this client.
              </p>
            </div>
            <Link href={`/dashboard/proposals?clientId=${client.id}`}>              
              <Button className="bg-klyvor-gradient text-white">
                <FileText size={16} className="mr-2" /> Open Proposals
              </Button>
            </Link>
          </div>

          {proposals.length === 0 ? (
            <div className="text-center py-14 border border-dashed border-[#27344B] rounded-xl">
              <FileText size={34} className="text-[#64748B] mx-auto mb-3" />
              <p className="text-white font-medium">No proposals yet</p>
              <p className="text-sm text-[#64748B] mt-1">
                Proposals linked to this client will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {proposals.map((proposal) => (
                <Link
                  key={proposal.id}
                  href="/dashboard/proposals"
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0B1020] border border-[#27344B] rounded-xl p-4 hover:border-primary/50"
                >
                  <div className="min-w-0">
                    <h3 className="text-white font-semibold truncate">
                      {proposal.title || "Untitled Proposal"}
                    </h3>
                    <p className="text-xs text-[#64748B] mt-1">
                      {proposal.created_at
                        ? `Created ${formatDate(proposal.created_at, "UTC", "DD/MM/YYYY")}`
                        : "Proposal"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-sm text-white font-semibold">
                      {money(proposal.total_amount, proposal.currency)}
                    </span>
                    <Badge variant="outline" className={statusStyle(proposal.status)}>
                      {readableStatus(proposal.status)}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Invoices */}
      {activeTab === "invoices" && (
        <section className="bg-[#111A2E] border border-[#27344B] rounded-2xl p-5 sm:p-6">
          <div className="flex justify-between items-center gap-3 mb-5">
            <div>
              <h2 className="text-xl font-bold text-white">Client Invoices</h2>
              <p className="text-sm text-[#64748B] mt-1">
                Billing records associated with this client.
              </p>
            </div>
            <Link href={`/dashboard/invoices?clientId=${client.id}`}>
              <Button className="bg-klyvor-gradient text-white">
                <Receipt size={16} className="mr-2" /> Open Invoices
              </Button>
            </Link>
          </div>

          {invoices.length === 0 ? (
            <div className="text-center py-14 border border-dashed border-[#27344B] rounded-xl">
              <Receipt size={34} className="text-[#64748B] mx-auto mb-3" />
              <p className="text-white font-medium">No invoices yet</p>
              <p className="text-sm text-[#64748B] mt-1">
                Invoices issued to this client will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {invoices.map((invoice) => (
                <Link
                  key={invoice.id}
                  href="/dashboard/invoices"
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0B1020] border border-[#27344B] rounded-xl p-4 hover:border-primary/50"
                >
                  <div>
                    <h3 className="text-white font-semibold">
                      {invoice.invoice_number || "Invoice"}
                    </h3>
                    <p className="text-xs text-[#64748B] mt-1">
                      {invoice.issue_date
                        ? `Issued ${formatDate(invoice.issue_date, "UTC", "DD/MM/YYYY")}`
                        : "Invoice"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-white font-semibold">
                      {money(invoice.total_amount, invoice.currency)}
                    </span>
                    <Badge variant="outline" className={statusStyle(invoice.status)}>
                      {readableStatus(invoice.status)}
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Notes & Activity */}
      {activeTab === "notes" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <section className="bg-[#111A2E] border border-[#27344B] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center gap-3 mb-4">
              <StickyNote size={19} className="text-primary" />
              <h2 className="text-xl font-bold text-white">Client Notes</h2>
            </div>
            <p className="text-sm text-[#C7D0E0] whitespace-pre-wrap leading-relaxed">
              {client.notes || "No notes have been added for this client yet."}
            </p>
            <Button
              onClick={() => setIsEditOpen(true)}
              variant="outline"
              className="mt-5 border-[#27344B] text-white"
            >
              <Edit size={15} className="mr-2" /> Edit Notes
            </Button>
          </section>

          <section className="bg-[#111A2E] border border-[#27344B] rounded-2xl p-5 sm:p-6">
            <div className="flex items-center gap-3 mb-5">
              <Activity size={19} className="text-primary" />
              <h2 className="text-xl font-bold text-white">Recent Activity</h2>
            </div>

            {activityItems.length === 0 ? (
              <p className="text-sm text-[#64748B] py-8 text-center">
                No related activity records yet.
              </p>
            ) : (
              <div className="space-y-4">
                {activityItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      className="flex items-start gap-3 group"
                    >
                      <div className="w-9 h-9 shrink-0 rounded-lg bg-[#0B1020] border border-[#27344B] flex items-center justify-center">
                        <Icon size={16} className="text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-white font-medium group-hover:text-primary">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#94A3B8] truncate mt-1">
                          {item.detail}
                        </p>
                        <p className="text-[11px] text-[#64748B] mt-1">
                          {formatDate(item.date, "UTC", "DD/MM/YYYY")}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Edit Client */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-[#0B1020] border-[#27344B] text-white sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Client</DialogTitle>
            <DialogDescription className="text-[#C7D0E0]">
              Update this client's information and notes.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUpdate} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Client Name</Label>
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="bg-[#111A2E] border-[#27344B] text-white"
              />
            </div>

            <div className="space-y-2">
              <Label>Company Name</Label>
              <Input
                value={editCompany}
                onChange={(e) => setEditCompany(e.target.value)}
                className="bg-[#111A2E] border-[#27344B] text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="bg-[#111A2E] border-[#27344B] text-white"
                />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="bg-[#111A2E] border-[#27344B] text-white"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={editStatus}
                onValueChange={(value) => setEditStatus(value ?? "prospect")}
              >
                <SelectTrigger className="bg-[#111A2E] border-[#27344B] text-white">
                  <SelectValue>{readableStatus(editStatus)}</SelectValue>
                </SelectTrigger>
                <SelectContent className="bg-[#111A2E] border-[#27344B] text-white">
                  <SelectItem value="prospect">Prospect</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="bg-[#111A2E] border-[#27344B] text-white resize-none h-28"
              />
            </div>

            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsEditOpen(false)}
                className="text-[#C7D0E0]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="bg-klyvor-gradient text-white"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
