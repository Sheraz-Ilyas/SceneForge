import { ConfigurationLoader } from "@/components/editor/ConfigurationLoader";

type ConfigurationPageProps = {
  params: {
    id: string;
  };
};

/**
 * Shareable configuration route.
 * Loads serializable scene data from client persistence and rebuilds the editor.
 */
export default function ConfigurationPage({ params }: ConfigurationPageProps) {
  return <ConfigurationLoader configurationId={params.id} />;
}
