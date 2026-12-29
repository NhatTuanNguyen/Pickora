import {normalizeVietnamese} from "./catalog-types.ts";
export type EditorIssue={field:string;label:string;message:string};
export type EditorResult={ok:true}|{ok:false;message:string;issues?:EditorIssue[]};

const labels:Record<string,string>={
 id:"Slug",name:"Tên sản phẩm",category:"Danh mục / chủ đề",tag:"Nhãn ngắn",budget:"Ngân sách dự kiến",
 description:"Mô tả",for:"Phù hợp với",checks:"Tiêu chí kiểm tra",trade:"Điểm cần cân nhắc",query:"Từ khóa tìm kiếm",
 image:"Hình ảnh",photo:"Tải ảnh",photoRights:"Quyền sử dụng ảnh",sourceUrl:"URL nguồn HTTPS",sourceLabel:"Tên nguồn",
 checkedOn:"Ngày kiểm tra",specs:"Thông số đã đối chiếu",affiliateUrl:"Link affiliate Shopee",title:"Tiêu đề",time:"Thời gian đọc",
 intro:"Mở bài",points:"Nội dung bài viết",products:"Sản phẩm liên quan"
};
const messages:Record<string,string>={
 id:"Chỉ dùng 1–90 ký tự chữ thường, số và dấu gạch ngang; không dùng slug new.",
 category:"Chọn một giá trị hợp lệ.",checks:"Nhập từ 1–12 tiêu chí, mỗi dòng dài 3–400 ký tự.",
 sourceUrl:"Nhập URL HTTPS hợp lệ của nguồn đã đối chiếu.",sourceLabel:"Nhập tên nguồn từ 2–180 ký tự.",
 checkedOn:"Nhập ngày kiểm tra hợp lệ, không nằm trong tương lai.",
 affiliateUrl:"Dùng URL HTTPS của Shopee và bổ sung đủ nguồn, tên nguồn, ngày kiểm tra.",
 specs:"Tối đa 12 thông số có tên riêng, mỗi dòng dạng Tên: Giá trị và cần có nguồn đã đối chiếu.",
 image:"Chọn hình minh họa hoặc ảnh sản phẩm hợp lệ.",
 points:"Nhập 1–30 mục; mỗi tiêu đề 2–180 ký tự, nội dung 10–3000 ký tự.",
 products:"Nhập tối đa 30 slug hợp lệ, phân cách bằng dấu phẩy."
};
export function editorIssue(field:string,message:string):EditorIssue{
 return {field,label:labels[field]??"Thông tin",message};
}
export function editorFailure(message:string,issues?:EditorIssue[]):EditorResult{
 return {ok:false,message,...(issues?.length?{issues}:{})};
}
type SchemaIssue={path:PropertyKey[];code:string;minimum?:number|bigint;maximum?:number|bigint};
export function validationFailure(errors:SchemaIssue[]):EditorResult{
 const issues:EditorIssue[]=[];
 for(const issue of errors){
  const root=String(issue.path[0]??"affiliateUrl");
  const field=root==="evidence"?String(issue.path[1]??"sourceUrl"):root;
  if(issues.some(v=>v.field===field))continue;
  const fallback=issue.code==="too_small"&&issue.minimum!==undefined?"Nhập ít nhất "+String(issue.minimum)+" ký tự.":
   issue.code==="too_big"&&issue.maximum!==undefined?"Nhập không quá "+String(issue.maximum)+" ký tự.":"Kiểm tra giá trị và định dạng.";
  issues.push(editorIssue(field,messages[field]??fallback));
 }
 return editorFailure("Chưa lưu thay đổi. Kiểm tra các trường bên dưới; dữ liệu bạn nhập vẫn được giữ nguyên.",issues);
}


export function parseSpecsInput(value:string){
 const lines=value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 const specs=[];
 for(const line of lines){
  const colon=line.indexOf(":");
  if(colon<1||!line.slice(colon+1).trim())return null;
  specs.push({label:line.slice(0,colon).trim(),value:line.slice(colon+1).trim()});
 }
 return specs;
}

export function slugFromTitle(title:string){
 const slug=normalizeVietnamese(title).replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,90).replace(/-+$/g,"");
 return slug==="new"?"new-item":slug;
}
