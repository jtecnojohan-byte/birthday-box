import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";

function client(){
  const account=process.env.R2_ACCOUNT_ID;
  const accessKeyId=process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey=process.env.R2_SECRET_ACCESS_KEY;
  if(!account||!accessKeyId||!secretAccessKey) throw new Error("Cloudflare R2 credentials are not configured");
  return new S3Client({region:"auto",endpoint:"https://"+account+".r2.cloudflarestorage.com",credentials:{accessKeyId,secretAccessKey}});
}
function bucket(){const value=process.env.R2_BUCKET_NAME;if(!value)throw new Error("R2_BUCKET_NAME is not configured");return value;}
export async function putPrivateObject(key:string,body:Buffer,contentType:string){
  await client().send(new PutObjectCommand({Bucket:bucket(),Key:key,Body:body,ContentType:contentType,ServerSideEncryption:"AES256"}));
}
export async function deletePrivateObject(key:string){
  await client().send(new DeleteObjectCommand({Bucket:bucket(),Key:key}));
}
