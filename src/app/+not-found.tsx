import { Redirect } from 'expo-router';

/** A link the app does not know opens the Recipes screen instead of an error page. */
export default function NotFound() {
  return <Redirect href="/" />;
}
