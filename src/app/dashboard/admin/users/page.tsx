"use client";

import { useState } from "react";
import { FitForgeApi } from "@/services/api";
import { Title, useAdmin, Records, Confirm, secondary, danger, field } from "../shared";

type Member = { _id: string; name: string; email: string; role: "ADMIN" | "USER"; createdAt: string };

export default function Members() {
  const { data, id, token, setData, feedback, setNotice } = useAdmin<Member[]>(FitForgeApi.users.getAll);
  const [filter, setFilter] = useState("");
  const [pending, setPending] = useState<{member: Member; remove: boolean}>();
  const member = pending?.member;
  const role = member?.role === "ADMIN" ? "USER" : "ADMIN";
  return <div className="space-y-6">
    <Title title="Members"/>{feedback}
    {data && <Records rows={data.filter(row => !filter || row.role === filter)}
      columns={["Member","Role","Joined","Actions"]} label="Search name or email" search={row => row.name+" "+row.email}
      filters={<select aria-label="Filter role" className={field} value={filter} onChange={e=>setFilter(e.target.value)}>
        <option value="">All roles</option><option value="USER">Members</option><option value="ADMIN">Admins</option>
      </select>}
      cells={row => [
        <div key="name"><strong>{row.name || "Unnamed member"}</strong><p className="text-muted-foreground">{row.email}</p></div>,
        row.role === "ADMIN" ? "Administrator" : "Member", new Date(row.createdAt).toLocaleDateString(),
        row._id === id ? "Your account" : <div key="actions" className="flex flex-wrap gap-2">
          <button className={secondary} onClick={()=>setPending({member:row,remove:false})}>Change role</button>
          <button className={danger} onClick={()=>setPending({member:row,remove:true})}>Delete</button>
        </div>
      ]}/>}
    {pending && member && data && <Confirm title={pending.remove ? "Delete member?" : "Change access?"}
      detail={pending.remove ? "Permanently delete the account for " + member.email + "?" :
        (role === "ADMIN" ? "Grant administrator access to " : "Remove administrator access from ") + member.email + "?"}
      action={pending.remove ? "Delete account" : "Change role"} close={()=>setPending(undefined)}
      submit={async () => {
        if (pending.remove) {
          await FitForgeApi.users.delete(member._id,token);
          setData(data.filter(row=>row._id !== member._id));
          setNotice("Account deleted.");
        } else {
          await FitForgeApi.users.updateRole({userId:member._id,role},token);
          setData(data.map(row=>row._id === member._id ? {...row,role} : row));
          setNotice("Role updated.");
        }
      }}/>}
  </div>;
}
