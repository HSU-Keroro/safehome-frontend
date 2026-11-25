import { router } from 'expo-router';
import { MembershipScreen } from '@/features/membership/MembershipScreen';
import { markSignedUp } from '@/stores/account';

export default function Membership() {
  return (
    <MembershipScreen
      onStartDemo={__DEV__ ? async () => {
        // 개발 시연용 프로필은 기존 메인·설정 화면의 정보를 사용한다.
        await markSignedUp();
        router.replace('/main');
      } : undefined}
      onSubmit={async () => {
        // TODO: 회원가입 API 가 생기면 form 을 전송한 뒤 이동
        await markSignedUp();
        router.replace('/main');
      }}
    />
  );
}
