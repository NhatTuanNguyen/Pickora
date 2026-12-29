import type { Product } from "./catalog-types.ts";

export type SetupSlot={id:string;label:string;why:string;ids:string[]};
export type SetupProfile={id:string;label:string;title:string;description:string;check:string;slots:SetupSlot[]};
export const SETUP_PROFILES:SetupProfile[]=[
 {
  id:"home",label:"Tại nhà",title:"Góc làm việc tại nhà",
  description:"Ưu tiên sự thoải mái khi học tập, gõ văn bản hoặc code nhiều giờ. Có thể bắt đầu với món còn thiếu thay vì thay hết phụ kiện.",
  check:"Đo kích thước bàn, xem màn hình và laptop hiện có. Bàn phím, chuột nên thử cách bố trí và cảm giác sử dụng trước khi mua.",
  slots:[
   {id:"keyboard",label:"Bàn phím",why:"Chọn bố cục và độ ồn phù hợp với không gian; lưu ý kết nối và phím tắt theo hệ điều hành.",ids:["keychron-v1-max","keychron-k2-v2-hot-swap","ban-phim"]},
   {id:"mouse",label:"Chuột",why:"Dáng cầm và kích cỡ tay quan trọng hơn số tính năng.",ids:["logitech-signature-m650","logitech-mx-master-3s","chuot"]},
   {id:"light",label:"Ánh sáng",why:"Bổ sung ánh sáng làm việc nếu phòng thiếu sáng; kiểm tra kiểu màn hình và vị trí lắp.",ids:["benq-screenbar-halo-2","den"]},
   {id:"stand",label:"Nâng màn hình laptop",why:"Cân nhắc giá đỡ cùng bàn phím và chuột rời để bố trí tư thế dễ chịu.",ids:["gia-do"]}
  ]
 },
 {
  id:"mobile",label:"Di động",title:"Làm việc linh hoạt ngoài nhà",
  description:"Giảm số phụ kiện cần mang theo khi học ở quán cà phê, làm việc theo chuyến hoặc di chuyển giữa các văn phòng.",
  check:"Kiểm tra chính xác laptop hỗ trợ USB-C Power Delivery và các giao thức xuất hình nào. Dùng bộ sạc, cáp và hub phù hợp, không suy ra tương thích chỉ từ hình dạng cổng.",
  slots:[
   {id:"charge",label:"Sạc và nguồn điện",why:"Chọn công suất theo thiết bị và số cổng thực tế cần dùng; công suất có thể chia giữa các cổng.",ids:["anker-735-ganprime-a2668","sac"]},
   {id:"connect",label:"Kết nối thiết bị",why:"Chỉ cần hub nếu thiếu cổng, xuất hình hoặc dùng thiết bị ngoại vi; đối chiếu tính năng từng cổng.",ids:["anker-555-a8383","hub"]},
   {id:"mouse",label:"Chuột mang theo",why:"Cân nhắc kích thước, kết nối và cách cất đầu thu.",ids:["logitech-signature-m650","chuot"]},
   {id:"audio",label:"Tai nghe",why:"Chọn theo thời gian đeo, tiếng ồn và nhu cầu gọi; kiểm tra microphone trước khi mua.",ids:["sony-wh-ch720n","logitech-zone-vibe-100","tai-nghe"]}
  ]
 },
 {
  id:"meeting",label:"Họp online",title:"Họp online và tập trung",
  description:"Ưu tiên giao tiếp rõ, không gian gọn và thiết bị phù hợp với thói quen họp hoặc học trực tuyến.",
  check:"Thử microphone, chất lượng cuộc gọi và khả năng kết nối với máy đang dùng; chống ồn khi nghe không đồng nghĩa chống ồn tốt khi nói.",
  slots:[
   {id:"audio",label:"Tai nghe có mic",why:"Ưu tiên khả năng nghe nói, sự thoải mái và kết nối với ứng dụng họp.",ids:["logitech-zone-vibe-100","sony-wh-ch720n","tai-nghe"]},
   {id:"light",label:"Ánh sáng làm việc",why:"Ánh sáng đều giúp bố trí không gian; nếu cần họp video, kiểm tra riêng ánh sáng chiếu lên mặt.",ids:["den","benq-screenbar-halo-2"]},
   {id:"stand",label:"Giá đỡ laptop",why:"Nâng góc nhìn camera/màn hình nếu cần, nhưng không bắt buộc nếu đã có màn hình ngoài.",ids:["gia-do"]},
   {id:"connect",label:"Kết nối bổ sung",why:"Chọn hub nếu thực sự thiếu cổng cho camera, chuột hoặc màn hình.",ids:["hub","anker-555-a8383"]}
  ]
 }
];
export function resolveSetup(profile:SetupProfile,products:Product[]){
 const lookup=new Map(products.map(p=>[p.id,p]));
 return profile.slots.map(slot=>({...slot,options:slot.ids.flatMap(id=>{const product=lookup.get(id);return product?[product]:[]})}));
}
export function appendSetupSaved(previous:string[],selection:string[],max=30){
 const ids=[...new Set(previous)].slice(0,max);
 let added=0,overflow=0;
 for(const id of new Set(selection)){
  if(ids.includes(id))continue;
  if(ids.length>=max){overflow++;continue}
  ids.push(id);added++;
 }
 return {ids,added,overflow};
}
