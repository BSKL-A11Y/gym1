'use client';
export default function DeleteForm({action,id,label,warning}:{action:(data:FormData)=>Promise<void>;id:string;label:string;warning:string}) {
 return <form action={action} onSubmit={event=>{if(!window.confirm(warning)) event.preventDefault();}}><input type="hidden" name="id" value={id}/><button type="submit" className="inline-edit delete-equipment">{label}</button></form>;
}
