import { useState } from 'react';
import { RequestDialog } from '@/components/request/RequestDialog';
import { ControllingScreen } from '@/features/controlling/ControllingScreen';
import { toControlDevice, toggleInput } from '@/features/controlling/devices';
import type { ControlDevice, RoomFilter } from '@/features/controlling/types';
import { useDevices } from '@/hooks/useDevices';
import { useSubmitRequest } from '@/hooks/useSubmitRequest';
import { goBackOrMain } from '@/lib/navigation';
import { connectionStore } from '@/stores/connection';
import type { DeviceId } from '@/types/api';

export default function Controlling() {
  const [room, setRoom] = useState<RoomFilter>('all');
  const { devices } = useDevices();
  const { submit, submitting, submitError, request, busy, dismiss } = useSubmitRequest();
  const { server, socket } = connectionStore.useSelector((s) => s);

  const controlDevices =
    devices
      ?.map((device) => toControlDevice(device, busy))
      .filter((device): device is ControlDevice => device !== null) ?? [];

  const hubLabel =
    server === 'unreachable'
      ? '허브에 연결할 수 없어요'
      : socket === 'open'
        ? 'Orange Pi 허브 연결됨 · 로컬 제어'
        : '허브 연결 확인 중';

  return (
    <>
      <ControllingScreen
        hubLabel={hubLabel}
        room={room}
        devices={controlDevices}
        onPressBack={goBackOrMain}
        onChangeRoom={setRoom}
        onAction={submit}
        onChangeDevice={(id, on) => submit(toggleInput(id as DeviceId, on))}
      />
      <RequestDialog
        brief
        request={request}
        submitting={submitting}
        submitError={submitError}
        onClose={dismiss}
      />
    </>
  );
}
