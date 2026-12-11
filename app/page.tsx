import { serverDb } from "@/lib/supabase";
export const revalidate = 0;
export default async function Home() {
  const db = await serverDb();
  const { data: products } = await db.from("products").select("*").eq("active",true).order("created_at",{ascending:false});
  return <><header className="nav"><div className="logo">SANDY <span>STORE</span></div><a href="#products">تسوق الآن</a></header><main className="wrap">
    <section className="hero"><div className="muted" style={{color:"#d7b594"}}>STYLE · QUALITY · ELEGANCE</div><h1>أناقتك تبدأ من هنا.</h1><p>اكتشف تشكيلتنا من الأحذية والشنط والإكسسوارات المختارة بعناية.</p><a href="#products"><button>اكتشف المنتجات</button></a></section>
    <section id="products"><h2 style={{marginTop:34}}>منتجاتنا</h2><div className="grid">{(products||[]).map((p:any)=><article className="card" key={p.id}><img src={p.images?.[0]||"https://placehold.co/600x600?text=SANDY+STORE"} alt={p.name}/><div className="pad"><b>{p.name}</b><p className="muted">{p.description}</p><div className="colors">{(p.colors||[]).map((c:string)=><span className="muted" key={c}>{c}</span>)}</div><div className="price">{Number(p.price).toLocaleString("ar-EG")} جنيه</div></div></article>)}</div>{(!products||products.length===0)&&<p className="muted">سيتم عرض المنتجات هنا بعد إضافتها من لوحة الإدارة.</p>}</section>
  </main><footer className="wrap muted">© SANDY STORE</footer></>;
}