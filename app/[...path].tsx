import { Text } from "react-native";
import { useLoaderData } from "expo-router";

export async function loader(_request: Request, params: Record<string, string | string[]>) {
  return { path: params.path };
}

export default function Page() {
  const data = useLoaderData<typeof loader>();
  // At a URL with a percent-encoded character, `data` is undefined during SSR, so this throws.
  return <Text>Loader data: {JSON.stringify(data.path)}</Text>;
}
