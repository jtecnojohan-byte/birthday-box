import { createHash, randomBytes } from "node:crypto";
export function createInvitationToken(){return randomBytes(32).toString("base64url");}
export function hashToken(token:string){return createHash("sha256").update(token).digest("hex");}
export function isRevealAllowed(revealAt:string,timezone="America/Bogota"){const parts=(d:Date)=>new Intl.DateTimeFormat("sv-SE",{timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",second:"2-digit",hourCycle:"h23"}).format(d);return parts(new Date())>=parts(new Date(revealAt));}
