
import DesignForm from "../../DesignForm";

export default async function EditDesignPage({ params }) {
  const { id } = await params;

  return <DesignForm designId={id} />;
}
