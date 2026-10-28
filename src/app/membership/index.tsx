import { router } from 'expo-router';
import { MembershipScreen } from '@/features/membership/MembershipScreen';

export default function Membership() {
  return (
    <MembershipScreen
      onSubmit={() => {
        // TODO: 회원가입 API 호출 (form 전송) 후 이동
        router.replace('/outing');
      }}
    />
  );
}
