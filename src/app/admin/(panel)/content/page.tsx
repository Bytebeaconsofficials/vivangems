import { getContent } from '@/lib/catalog';
import { FIELDS } from '@/lib/content';
import { ContentForm } from '../../ui';

export default async function ContentPage() {
  const values = await getContent();
  return (
    <>
      <header className="adm-head"><h1 className="h"><i>S</i>ite text.</h1></header>
      <ContentForm fields={FIELDS} values={values} />
    </>
  );
}
