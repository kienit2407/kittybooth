export type CommunityStatus = "uploading" | "pending" | "published" | "rejected" | "removed";
export type CommunityReportReason = "privacy" | "inappropriate" | "spam" | "other";
export interface CommunityPost {
  id:string; nickname:string|null; width:number; height:number; createdAt:string; publishedAt:string|null;
  likes:number; liked:boolean; status:CommunityStatus; reports?:number;
}
export interface CommunityFeed { data:CommunityPost[]; nextCursor:string|null }
export interface CommunityOwnerEntry { id:string; token:string; nickname:string|null; createdAt:string }
export const reportOptions = [
  {value:"privacy",label:"Quyền riêng tư / chưa đồng ý"}, {value:"inappropriate",label:"Nội dung không phù hợp"},
  {value:"spam",label:"Spam hoặc quảng cáo"}, {value:"other",label:"Lý do khác"},
] as const;
