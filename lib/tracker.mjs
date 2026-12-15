export const stages=["Saved","Preparing","Applied","Accepted","Closed"];
export function validEntry(value,ids){return value && ids.includes(value.record) && stages.includes(value.stage) && typeof value.note==="string" && value.note.length<=2000}
export function sameOrigin(request){return request.headers.get("origin")===new URL(request.url).origin}
export const listSQL="SELECT record, stage, note FROM saved WHERE owner = ? ORDER BY record";
export const writeSQL="INSERT INTO saved(owner,record,stage,note) VALUES(?,?,?,?) ON CONFLICT(owner,record) DO UPDATE SET stage=excluded.stage,note=excluded.note";
export const removeSQL="DELETE FROM saved WHERE owner=? AND record=?";