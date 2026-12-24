import { ProfileError } from "../../../components/profile/profile-error";

export default function ProfileNotFound() {
  return (
    <ProfileError
      title="No profile at that link"
      message="That address isn't a LinkedIn profile we can show. Profile URLs look like https://www.linkedin.com/in/username."
    />
  );
}
