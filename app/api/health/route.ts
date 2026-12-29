import {NextResponse} from "next/server";
export async function GET(){return NextResponse.json({ok:true,service:"birthday-box",version:"0.3.0"});}
