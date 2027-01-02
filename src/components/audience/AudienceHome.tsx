"use client";

import { useState } from "react";
import { ListFilter, ListPlus, Pencil, Tags, Trash2, Upload, UserPlus } from "lucide-react";
import { askConfirm, askText } from "@/mail/components/app/Dialogs";
import { errorText, must, timeAgo, type ViewProps } from "@/mail/components/app/ui";
import { ruleWords } from "@/mail/lib/contacts/rules";
import { fmtNum } from "@/lib/format";
import { MenuButton, MenuItem, MenuLine, SplitButton } from "../Menu";
import { ToolIntro } from "../ToolIntro";
import { Button, ErrorNote, Loading, Page } from "../ui";
import { ImportSheet } from "./ImportSheet";
import { PersonSheet } from "./PersonSheet";
import { SegmentSheet } from "./SegmentSheet";
import { TopicsSheet } from "./TopicsSheet";
import { audienceChanged, NUM, TD, TH, useAudience, type List, type Segment } from "./shared";

// Audience: everyone you can send a campaign to, then the lists and segments made of them.

type Open = { kind: "import" } | { kind: "person" } | { kind: "segment"; segment: Segment | null } | { kind: "topics" } | null;

export function AudienceHome({ sb, ws, navigate }: ViewProps) {
  const audience = useAudience(sb, ws.id);
  const [open, setOpen] = useState<Open>(null);
  const [error, setError] = useState("");
  const a = audience.data;

  const run = async (fn: () => Promise<unknown>) => {
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(errorText(e));
    }
  };
  const newList = () =>
    run(async () => {
      const name = await askText("Name this list", { placeholder: "Newsletter", ok: "Create", picture: "list" });
      if (!name?.trim()) return;
      const id = must(await sb.rpc("list_save", { p_ws: ws.id, p_id: null, p_name: name.trim() })) as string;
      audienceChanged();
      navigate("audience", id);
    });
  const rename = (l: List) =>
    run(async () => {
      const name = await askText("Rename list", { initial: l.name, ok: "Rename", picture: "list" });
      if (!name?.trim() || name.trim() === l.name) return;
      must(await sb.rpc("list_save", { p_ws: ws.id, p_id: l.id, p_name: name.trim() }));
      audienceChanged();
    });
  const remove = (x: List | Segment, kind: "list" | "segment") =>
    run(async () => {
      if (!(await askConfirm(`Delete ${x.name}?`, { body: "The people in it stay in your audience.", ok: "Delete", danger: true }))) return;
      must(await sb.rpc(kind === "list" ? "list_delete" : "segment_delete", { p_ws: ws.id, p_id: x.id }));
      audienceChanged();
    });

  const row = (x: { id: string; name: string; type: string; line?: string; people: number | null; at?: string; menu?: React.ReactNode }) => (
    <tr key={x.id} onClick={() => navigate("audience", x.id)} className="cursor-pointer border-b border-line transition-colors hover:bg-hover">
      <td className={`${TD} py-2 md:pl-6`}>
        <button type="button" className="block text-left font-medium wrap-anywhere text-ink">
          {x.name}
        </button>
        {x.line ? <span className="block max-w-[60ch] truncate text-[13px] text-muted">{x.line}</span> : null}
      </td>
      <td className={`${TD} ${NUM} text-muted`}>{x.type}</td>
      <td className={`${TD} ${NUM} text-right`}>{x.people === null ? <span className="text-danger">Broken</span> : fmtNum(x.people)}</td>
      <td className={`${TD} whitespace-nowrap text-muted`}>{x.at ? timeAgo(x.at) : ""}</td>
      <td className={`${TD} w-12 pr-4`} onClick={(e) => e.stopPropagation()}>
        {x.menu}
      </td>
    </tr>
  );
  const started = !!a && (a.people > 0 || a.lists.length > 0 || a.segments.length > 0);
  return (
    <Page
      title="Audience"
      flush
      actions={
        started ? (
          <SplitButton
            onClick={() => setOpen({ kind: "import" })}
            menuLabel="More to add"
            menu={
              <>
                <MenuItem icon={<UserPlus />} onClick={() => setOpen({ kind: "person" })}>
                  One person
                </MenuItem>
                <MenuItem icon={<ListPlus />} onClick={() => void newList()}>
                  New list
                </MenuItem>
                <MenuItem icon={<ListFilter />} onClick={() => setOpen({ kind: "segment", segment: null })}>
                  New segment
                </MenuItem>
                <MenuLine />
                <MenuItem icon={<Tags />} onClick={() => setOpen({ kind: "topics" })}>
                  Topics
                </MenuItem>
              </>
            }
          >
            Import people
          </SplitButton>
        ) : undefined
      }
    >
      {error || audience.error ? (
        <div className="p-4 md:px-6">
          <ErrorNote message={error || audience.error} />
        </div>
      ) : null}
      {!a ? (
        audience.error ? null : (
          <Loading />
        )
      ) : started ? (
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th className={`${TH} md:pl-6`}>Name</th>
                <th className={TH}>Type</th>
                <th className={`${TH} text-right`}>People</th>
                <th className={TH}>Changed</th>
                <th className={TH}>
                  <span className="sr-only">More</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {row({ id: "everyone", name: "Everyone", type: "all", line: a.people ? `${fmtNum(a.subscribed)} subscribed` : undefined, people: a.people })}
              {a.lists.map((l) =>
                row({
                  id: l.id,
                  name: l.name,
                  type: "list",
                  people: l.people,
                  at: l.updated_at,
                  menu: (
                    <MenuButton label={`More for ${l.name}`}>
                      <MenuItem icon={<Pencil />} onClick={() => void rename(l)}>
                        Rename
                      </MenuItem>
                      <MenuItem icon={<Trash2 />} danger onClick={() => void remove(l, "list")}>
                        Delete
                      </MenuItem>
                    </MenuButton>
                  ),
                }),
              )}
              {a.segments.map((s) =>
                row({
                  id: s.id,
                  name: s.name,
                  type: "segment",
                  line: ruleWords(s.rule, a.lists),
                  people: s.people,
                  at: s.updated_at,
                  menu: (
                    <MenuButton label={`More for ${s.name}`}>
                      <MenuItem icon={<Pencil />} onClick={() => setOpen({ kind: "segment", segment: s })}>
                        Edit
                      </MenuItem>
                      <MenuItem icon={<Trash2 />} danger onClick={() => void remove(s, "segment")}>
                        Delete
                      </MenuItem>
                    </MenuButton>
                  ),
                }),
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <ToolIntro
          figure="drawer"
          title={"Keep your people here.\nSort them your way."}
          lead="Put people on lists, or make a segment that keeps itself up to date, like everyone who opened an email this month."
          action={
            <>
              <Button onClick={() => setOpen({ kind: "import" })}>
                <Upload />
                Import a CSV
              </Button>
              <Button variant="ghost" onClick={() => setOpen({ kind: "person" })}>
                Add one person
              </Button>
            </>
          }
        />
      )}
      {open?.kind === "import" && a ? <ImportSheet sb={sb} ws={ws.id} audience={a} onDone={(list) => navigate("audience", list ?? "everyone")} onClose={() => setOpen(null)} /> : null}
      {open?.kind === "person" && a ? <PersonSheet sb={sb} ws={ws.id} audience={a} id={null} onClose={() => setOpen(null)} /> : null}
      {open?.kind === "topics" ? <TopicsSheet sb={sb} ws={ws.id} onClose={() => setOpen(null)} /> : null}
      {open?.kind === "segment" && a ? <SegmentSheet sb={sb} ws={ws.id} audience={a} segment={open.segment} onSaved={(id) => navigate("audience", id)} onClose={() => setOpen(null)} /> : null}
    </Page>
  );
}
