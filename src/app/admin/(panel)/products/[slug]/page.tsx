import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getItem } from '@/lib/catalog';
import { listImages } from '@/lib/media';
import { ProductForm } from '../../../ui';

export default async function EditProduct({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [item, images] = await Promise.all([getItem(slug, { includeHidden: true }), listImages()]);
  if (!item) notFound();
  return (
    <>
      <header className="adm-head">
        <Link className="adm-back cap" href="/admin/products">← All products</Link>
        <h1 className="h"><i>{item.name[0]}</i>{item.name.slice(1)}.</h1>
        <p className="adm-sub">/collections/{item.category}/{item.slug}{item.ring ? ' · has a 3D model' : ''}</p>
      </header>
      <ProductForm item={item} images={images} />
    </>
  );
}
