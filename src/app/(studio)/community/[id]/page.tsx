import CommunityClientLoader from "../CommunityClientLoader";
export const metadata={title:"Góc ảnh KittyBooth",description:"Một khoảnh khắc từ cộng đồng KittyBooth.",robots:{index:false,follow:true}};
export default async function Page({params}:{params:Promise<{id:string}>}){return <CommunityClientLoader initialId={(await params).id}/>;}
