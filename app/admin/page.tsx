
"use client";
import { useEffect,useState } from "react";
import { browserDb } from "@/lib/supabase";
import { useRouter } from "next/navigation";

type Product = {
  id:string;
  name:string;
  category:string;
  price:number;
  colors:string[];
  description:string;
  images:string[];
  active:boolean;
};

export default function Admin(){
  const db=browserDb(),router=useRouter();
  const [items,setItems]=useState<Product[]>([]);
  const [name,setName]=useState("");
  const [category,setCategory]=useState("أحذية");
  const [price,setPrice]=useState("");
  const [colors,setColors]=useState("");
  const [description,setDescription]=useState("");
  const [files,setFiles]=useState<FileList|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [mode,setMode]=useState("manual");

  async function load(){
    const {data:{user}}=await db.auth.getUser();
    if(!user){router.replace("/login");return;}
    const {data}=await db.from("products").select("*").order("created_at",{ascending:false});
    setItems((data||[]) as Product[]);
  }

  useEffect(()=>{load()},[]);

  async function save(e:React.FormEvent){
    e.preventDefault();
    setBusy(true);
    setMessage("");
    let images:string[]=[];

    if(files){
      for(const file of Array.from(files)){
        const path=`${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`;
        const {error}=await db.storage.from("product-images").upload(path,file,{upsert:false});
        if(error){
          setMessage("فشل رفع صورة: "+error.message);
          setBusy(false);
          return;
        }
        const {data}=db.storage.from("product-images").getPublicUrl(path);
        images.push(data.publicUrl);
      }
    }

    const {error}=await db.from("products").insert({
      name,category,price:Number(price),
      colors:colors.split(/[،,]/).map(x=>x.trim()).filter(Boolean),
      description,images,active:true
    });

    setBusy(false);
    if(error){setMessage("لم يتم الحفظ: "+error.message);return;}
    setName("");setPrice("");setColors("");setDescription("");
    setFiles(null);setMessage("تمت إضافة المنتج.");
    load();
  }

  async function remove(id:string){
    if(!confirm("حذف المنتج؟"))return;
    const {error}=await db.from("products").delete().eq("id",id);
    setMessage(error?.message||"تم الحذف");
    load();
  }

  async function logout(){
    await db.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <main className="wrap">
      <header className="row" style={{justifyContent:"space-between"}}>
        <div>
          <div className="logo">SANDY <span>STORE</span></div>
          <h2>لوحة المدير</h2>
        </div>
        <button className="secondary" onClick={logout}>تسجيل الخروج</button>
      </header>

      <section className="panel">
        <h3>إضافة منتج</h3>
        <form onSubmit={save}>
          <div className="adminGrid">
            <div className="field">
              <label>اسم المنتج</label>
              <input required value={name} onChange={e=>setName(e.target.value)}/>
            </div>
            <div className="field">
              <label>القسم</label>
              <select value={category} onChange={e=>setCategory(e.target.value)}>
                <option>أحذية</option>
                <option>شنط</option>
                <option>إكسسوارات</option>
                <option>ملابس</option>
                <option>أخرى</option>
              </select>
            </div>
            <div className="field">
              <label>السعر بالجنيه</label>
              <input required min="0" type="number" value={price} onChange={e=>setPrice(e.target.value)}/>
            </div>
            <div className="field">
              <label>الألوان (افصل بفاصلة)</label>
              <input value={colors} onChange={e=>setColors(e.target.value)} placeholder="أسود، أبيض، بيج"/>
            </div>
            <div className="field">
              <label>صور المنتج</label>
              <input type="file" accept="image/*" multiple onChange={e=>setFiles(e.target.files)}/>
            </div>
            <div className="field">
              <label>طريقة الوصف</label>
              <select value={mode} onChange={e=>setMode(e.target.value)}>
                <option value="manual">أكتب الوصف بنفسي</option>
                <option value="ai">اقتراح وصف بالذكاء الاصطناعي (يتطلب إعداد مفتاح API)</option>
              </select>
            </div>
            <div className="field" style={{gridColumn:"1/-1"}}>
              <label>الوصف</label>
              <textarea required rows={4} value={description} onChange={e=>setDescription(e.target.value)} placeholder={mode==="ai"?"ميزة إنشاء الوصف تحتاج تفعيل خدمة الذكاء الاصطناعي في إعدادات الاستضافة.":"اكتب وصف المنتج هنا..."}/>
            </div>
          </div>
          <button disabled={busy}>{busy?"جارٍ الحفظ...":"حفظ المنتج"}</button>
          <span className="muted">{message}</span>
        </form>
      </section>

      <section className="panel">
        <h3>المنتجات الحالية ({items.length})</h3>
        {items.map(p=>(
          <div className="row" key={p.id} style={{justifyContent:"space-between",borderBottom:"1px solid #eee",padding:"12px 0"}}>
            <div>
              <b>{p.name}</b>
              <div className="muted">{p.category} · {p.price} جنيه</div>
            </div>
            <button className="danger" onClick={()=>remove(p.id)}>حذف</button>
          </div>
        ))}
      </section>
    </main>
  );
}
