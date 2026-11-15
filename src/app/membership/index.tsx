import { router } from 'expo-router';
import { MembershipScreen } from '@/features/membership/MembershipScreen';
import { markSignedUp } from '@/stores/account';

export default function Membership() {
  return (
    <MembershipScreen
      onSubmit={async () => {
        // TODO: 회원가입 API 가 생기면 form 을 전송한 뒤 이동
        await markSignedUp();
        router.replace('/main');
      }}
    />
  );
}
