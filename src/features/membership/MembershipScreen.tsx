import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { colors } from '@/constants/Colors';
import { calcAge, formatBirth, nextBirthDigits } from '@/features/membership/birth';
import { Checkbox } from '@/features/membership/components/Checkbox';
import { FormField } from '@/features/membership/components/FormField';
import { UnderlineInput } from '@/features/membership/components/UnderlineInput';
import { formatPhone, isValidPhone, nextPhoneDigits } from '@/features/membership/phone';
import type { SignupForm } from '@/features/membership/types';
import { useContrastStyles } from '@/hooks/useContrast';

const INITIAL_FORM: SignupForm = {
  name: '',
  postcode: '',
  address: '',
  addressDetail: '',
  birth: '',
  height: '',
  weight: '',
  medicalHistory: '',
  guardianPhone: '',
  agreeTerms: false,
  agreePrivacy: false,
};

const onlyNumber = (text: string) => text.replace(/[^0-9.]/g, '');

type Props = {
  onSubmit: (form: SignupForm) => void;
  onStartDemo?: () => void;
};

export function MembershipScreen({ onSubmit, onStartDemo }: Props) {
  const styles = useContrastStyles(baseStyles);
  const [form, setForm] = useState(INITIAL_FORM);

  const update = <K extends keyof SignupForm>(key: K, value: SignupForm[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const age = calcAge(form.birth);
  const agreeAll = form.agreeTerms && form.agreePrivacy;
  // 보호자 연락처는 선택 항목 — 비어 있거나, 입력했다면 올바른 번호여야 함
  const guardianPhoneOk = form.guardianPhone === '' || isValidPhone(form.guardianPhone);
  const canSubmit =
    form.name.trim() !== '' &&
    form.postcode !== '' &&
    form.address !== '' &&
    age !== null &&
    guardianPhoneOk &&
    agreeAll;

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Text variant="bold28" style={styles.center}>
              회원가입
            </Text>
            <Text variant="regular15" color={colors.red.normal} style={styles.right}>
              *은 필수 입력 사항입니다.
            </Text>
          </View>

          {__DEV__ && onStartDemo && (
            <Button label="정순옥 시연으로 시작" variant="outline" onPress={onStartDemo} />
          )}

          <FormField label="이름" required>
            <UnderlineInput value={form.name} onChangeText={(v) => update('name', v)} />
          </FormField>

          <FormField label="주소" required>
            <View style={styles.postcodeRow}>
              <UnderlineInput
                style={styles.flex}
                placeholder="우편번호"
                keyboardType="number-pad"
                value={form.postcode}
                onChangeText={(v) => update('postcode', v)}
              />
              <Pressable
                onPress={() => {
                  // TODO: 우편번호 검색(카카오 우편번호 등) 연결 후 postcode, address 채우기
                }}
                style={({ pressed }) => [styles.searchButton, pressed && styles.pressed]}
              >
                <Text variant="semibold16">우편번호 검색</Text>
              </Pressable>
            </View>
            <UnderlineInput
              placeholder="주소"
              value={form.address}
              onChangeText={(v) => update('address', v)}
            />
            <UnderlineInput
              placeholder="상세 주소"
              value={form.addressDetail}
              onChangeText={(v) => update('addressDetail', v)}
            />
          </FormField>

          <FormField label="나이" required>
            <UnderlineInput
              placeholder="YYYY년 MM월 DD일"
              keyboardType="number-pad"
              value={formatBirth(form.birth)}
              onChangeText={(v) => update('birth', nextBirthDigits(form.birth, v))}
              unit={age !== null ? `만 ${age}세` : undefined}
            />
          </FormField>

          <FormField label="신장">
            <UnderlineInput
              keyboardType="decimal-pad"
              value={form.height}
              onChangeText={(v) => update('height', onlyNumber(v))}
              unit="cm"
            />
          </FormField>

          <FormField label="체중">
            <UnderlineInput
              keyboardType="decimal-pad"
              value={form.weight}
              onChangeText={(v) => update('weight', onlyNumber(v))}
              unit="kg"
            />
          </FormField>

          <FormField label="질병 이력">
            <UnderlineInput
              value={form.medicalHistory}
              onChangeText={(v) => update('medicalHistory', v)}
            />
          </FormField>

          <FormField label="보호자 연락처">
            <UnderlineInput
              placeholder="010-0000-0000"
              keyboardType="phone-pad"
              textContentType="telephoneNumber"
              value={formatPhone(form.guardianPhone)}
              onChangeText={(v) => update('guardianPhone', nextPhoneDigits(form.guardianPhone, v))}
            />
            {!guardianPhoneOk && (
              <Text variant="regular15" color={colors.red.normal}>
                휴대폰 번호를 끝까지 입력해 주세요.
              </Text>
            )}
          </FormField>

          <View style={styles.agreements}>
            <Checkbox
              emphasized
              label="약관 전체 동의"
              checked={agreeAll}
              onChange={(checked) =>
                setForm((prev) => ({ ...prev, agreeTerms: checked, agreePrivacy: checked }))
              }
            />
            <Checkbox
              label="이용 약관 동의(필수)"
              checked={form.agreeTerms}
              onChange={(checked) => update('agreeTerms', checked)}
            />
            <Checkbox
              label="개인 정보 수집 및 이용 동의(필수)"
              checked={form.agreePrivacy}
              onChange={(checked) => update('agreePrivacy', checked)}
            />
          </View>

          <Button
            label="시작하기"
            variant="accent"
            disabled={!canSubmit}
            onPress={() => onSubmit(form)}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const baseStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  container: {
    padding: 24,
    gap: 28,
  },
  header: {
    gap: 12,
  },
  center: {
    textAlign: 'center',
  },
  right: {
    textAlign: 'right',
  },
  postcodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  searchButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 4,
    borderColor: colors.white.dark,
  },
  pressed: {
    opacity: 0.6,
  },
  agreements: {
    gap: 14,
  },
});
