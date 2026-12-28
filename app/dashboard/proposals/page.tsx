
"use client";

import { PageLoading } from "@/components/ui/states";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Plus,
  FileText,
  ArrowRight,
  Lock,
  FolderKanban,
  Loader2,
} from "lucide-react";
import ProposalBuilder from "@/components/features/proposals/ProposalBuilder";
import {
  saveProposalAction,
  convertAcceptedProposalToProjectAction,
} from "@/app/actions/proposals";
import { toast } from "sonner";
import Link from "next/link";
import { useRouter } from "next/navigation";

const readableStatus = (status: string) => {
  const labels: Record<string, string> = {
    draft: "Draft",
    sent: "Sent",
    viewed: "Viewed",
    accepted: "Accepted",
    approved: "Approved",
    rejected: "Rejected",
    declined: "Declined",
    expired: "Expired",
    pending: "Pending",
  };

  return labels[status?.toLowerCase()] ||
    "Under Review";
};

export default function ProposalsPage() {
  const supabase = createClient();
  const router = useRouter();

  const [proposals, setProposals] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isBuilding, setIsBuilding] = useState(false);
  const [editingProposal, setEditingProposal] = useState<any>(null);
  const [isLocked, setIsLocked] = useState(false);
  const [contextProject, setContextProject] = useState<any>(null);
  const [contextClient, setContextClient] = useState<any>(null);
  const [convertingId, setConvertingId] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data: sub } = await supabase
      .from("user_subscriptions")
      .select("plan_id, status")
      .eq("user_id", user.id)
      .single();

    const plan = sub?.status === "active" ? sub?.plan_id : "free";

    if (plan === "free" || plan === "productivity") {
      setIsLocked(true);
      setLoading(false);
      return;
    }

    const [propRes, clientRes, projectRes] = await Promise.all([
      supabase
        .from("proposals")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("clients")
        .select("id, name")
        .order("name"),
      supabase
        .from("projects")
        .select("id, name, client_id")
        .order("name"),
    ]);

    setProposals(propRes.data || []);
    setClients(clientRes.data || []);
    const requestedClientId = new URLSearchParams(
  window.location.search
).get("clientId");

const matchedClient = (clientRes.data || []).find(
  (client: any) => client.id === requestedClientId
);

setContextClient(matchedClient || null);

    const loadedProjects = projectRes.data || [];
    setProjects(loadedProjects);

    const requestedId = new URLSearchParams(
      window.location.search
    ).get("projectId");

    const matchedProject = loadedProjects.find(
      (project: any) => project.id === requestedId
    );

    setContextProject(matchedProject || null);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async (data: any) => {
    const payload = editingProposal
      ? { ...data, id: editingProposal.id }
      : data;

    const res = await saveProposalAction(payload);

    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success(editingProposal ? "Proposal updated." : "Proposal saved.");
      setIsBuilding(false);
      setEditingProposal(null);
      await fetchData();
    }
  };

  const handleConvert = async (proposal: any) => {
    if (convertingId) return;

    setConvertingId(proposal.id);

    const result = await convertAcceptedProposalToProjectAction(proposal.id);

    if (result.error) {
      toast.error(result.error);
    } else if (result.projectId) {
      toast.success(
        result.alreadyLinked
          ? "This proposal is already connected to a project."
          : "Accepted proposal converted into a project."
      );

      router.push(`/dashboard/projects/${result.projectId}`);
    }

    setConvertingId(null);
  };

  const handleEdit = (proposal: any) => {
    setEditingProposal(proposal);
    setIsBuilding(true);
  };

  const handleNew = () => {
    setEditingProposal(null);
    setIsBuilding(true);
  };

  const handleCancel = () => {
    setIsBuilding(false);
    setEditingProposal(null);
  };

  if (loading) return <PageLoading />;

  if (isLocked) {
    return (
      <div className="p-8 text-center max-w-lg mx-auto mt-20">
        <Lock className="w-16 h-16 text-[#F59E0B] mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-white mb-2">
          Proposal Studio is Locked
        </h1>
        <p className="text-[#C7D0E0] mb-8">
          Upgrade to the Professional plan to generate beautiful,
          professional proposals for your clients.
        </p>
        <Link href="/dashboard/settings/billing">
          <Button className="bg-klyvor-gradient text-white">
            View Upgrades
          </Button>
        </Link>
      </div>
    );
  }

  if (isBuilding) {
    return (
      <div className="h-[calc(100vh-8rem)]">
        <ProposalBuilder
          proposal={editingProposal}
          clients={clients}
          projects={projects}
          defaultProjectId={contextProject?.id || "none"}
          defaultClientId={
  contextProject?.client_id ||
  contextClient?.id ||
  "none"
          }
          onSave={handleSave}
          onCancel={handleCancel}
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-20 animate-in fade-in duration-500">
      <div className="flex justify-between items-end gap-4">
        <div>
          <span className="text-primary font-bold text-xs tracking-[0.2em] uppercase mb-2 block">
            Professional
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Proposal Studio
          </h1>
          <p className="text-[#C7D0E0]">
            Create, manage, and export proposals to win clients.
          </p>
        </div>

        <Button
          onClick={handleNew}
          className="bg-klyvor-gradient text-white h-11"
        >
          <Plus size={18} className="mr-2" />
          New Proposal
        </Button>
      </div>

      {contextProject && (
        <div className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-[#C7D0E0]">
          Creating work for project:{" "}
          <span className="font-semibold text-white">
            {contextProject.name}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {proposals.length === 0 ? (
          <div className="col-span-full border border-dashed border-[#27344B] rounded-xl p-10 text-center bg-[#111A2E]/50">
            <FileText className="w-10 h-10 text-[#64748B] mx-auto mb-4" />
            <h3 className="text-white font-medium">No proposals yet.</h3>
            <p className="text-sm text-[#64748B]">
              Create your first proposal to get started.
            </p>
          </div>
        ) : (
          proposals.map((proposal) => {
            const status = String(proposal.status || "draft").toLowerCase();
            const canConvert = ["accepted", "approved"].includes(status);

            return (
              <div
                key={proposal.id}
                className="bg-[#0B1020] border border-[#27344B] p-5 rounded-xl hover:border-primary/40 transition-all flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => handleEdit(proposal)}
                  className="text-left flex flex-col flex-1 w-full"
                >
                  <h3 className="text-lg font-bold text-white mb-1 hover:text-primary transition-colors">
                    {proposal.title || "Untitled Proposal"}
                  </h3>

                  <p className="text-sm text-[#64748B]">
                    Client:{" "}
                    {clients.find((client) => client.id === proposal.client_id)?.name || "No client"}
                  </p>

                  <p className="my-4 text-sm font-semibold text-white">
                    {proposal.currency || "USD"}{" "}
                    {Number(proposal.total_amount || 0).toLocaleString()}
                  </p>

                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-[#27344B] w-full">
                    <span className="text-xs font-semibold text-[#C7D0E0]">
                      {readableStatus(status)}
                    </span>
                    <span className="text-primary text-xs flex items-center gap-1">
                      Edit <ArrowRight size={14} />
                    </span>
                  </div>
                </button>

                {proposal.project_id ? (
                  <Link
                    href={`/dashboard/projects/${proposal.project_id}`}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-white"
                  >
                    <FolderKanban size={16} />
                    Open connected project
                    <ArrowRight size={14} />
                  </Link>
                ) : canConvert ? (
                  <Button
                    type="button"
                    onClick={() => handleConvert(proposal)}
                    disabled={convertingId !== null}
                    className="mt-4 w-full bg-klyvor-gradient text-white"
                  >
                    {convertingId === proposal.id ? (
                      <>
                        <Loader2 size={16} className="mr-2 animate-spin" />
                        Creating project...
                      </>
                    ) : (
                      <>
                        <FolderKanban size={16} className="mr-2" />
                        Convert to Project
                      </>
                    )}
                  </Button>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
