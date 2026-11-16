import { StatusScreen } from '@/components/layout/StatusScreen';

export default function NotFound() {
  return (
    <StatusScreen
      image={require('@assets/images/sad.png')}
      message="존재하지 않는 페이지입니다."
    />
  );
}