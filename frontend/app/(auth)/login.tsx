import { Text } from "@/components/ui/text";
import { useColorScheme } from "@/hooks/use-color-scheme";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "expo-router";
import { Eye, EyeOff, UserRound } from "lucide-react-native";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { cn } from "@/constants/utils";
import { supabase } from "@/services/supabase.service";

export default function Login() {
  const colorScheme = useColorScheme() ?? "light";
  const isDark = colorScheme === "dark";
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isCompact = width < 380 || height < 700;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [secureText, setSecureText] = useState(true);
  const router = useRouter();

  async function signIn(email: any, password: any) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("Invalid Credentials.");
      return;
    }

    setEmail("");
    setPassword("");

    router.replace("/(drawer)/(tabs)/chat");
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className={cn("flex-1", isDark ? "bg-black" : "bg-white")}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: isCompact ? 16 : 24,
          paddingTop: Math.max(insets.top, 16) + 8,
          paddingBottom: Math.max(insets.bottom, 16) + 8,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Card
          className={cn(
            "w-full max-w-[400px] rounded-2xl border p-0 overflow-hidden",
            isDark ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"
          )}
        >
          <CardHeader className="items-center px-6 pt-6 pb-2">
            {/* Avatar icon */}
            <View
              className={cn(
                "items-center justify-center rounded-full border mb-3",
                isCompact ? "p-3 mt-1" : "p-4 mt-3",
                isDark ? "bg-zinc-800 border-zinc-700" : "bg-zinc-100 border-zinc-200"
              )}
            >
              <UserRound
                size={isCompact ? 38 : 46}
                color={isDark ? "#a1a1aa" : "#71717a"}
              />
            </View>
            <Text
              className={cn(
                "text-center font-bold mb-1",
                isCompact ? "text-lg" : "text-xl",
                isDark ? "text-white" : "text-zinc-900"
              )}
            >
              Welcome back
            </Text>
            <Text className={cn("text-center text-sm", isDark ? "text-zinc-400" : "text-zinc-500")}>
              Sign in to EaseDucation
            </Text>
          </CardHeader>

          <CardContent className="px-6 py-4">
            <View className="gap-4">
              <View className="gap-1.5">
                <Label
                  htmlFor="email"
                  className={isDark ? "text-zinc-200" : "text-zinc-700"}
                >
                  Email
                </Label>
                <Input
                  id="email"
                  value={email}
                  autoComplete="email"
                  onChangeText={(text) => setEmail(text)}
                  placeholder="user@example.com"
                  placeholderTextColor={isDark ? "#71717a" : "#a1a1aa"}
                  className={cn(
                    "rounded-xl",
                    isDark
                      ? "bg-zinc-800/80 text-white border-zinc-700"
                      : "bg-zinc-100 text-zinc-900 border-zinc-200"
                  )}
                />
              </View>

              <View className="gap-1.5">
                <Label
                  htmlFor="password"
                  className={isDark ? "text-zinc-200" : "text-zinc-700"}
                >
                  Password
                </Label>
                <View className="flex-row gap-2">
                  <Input
                    id="password"
                    value={password}
                    secureTextEntry={secureText}
                    onChangeText={(text) => setPassword(text)}
                    placeholder="••••••••"
                    placeholderTextColor={isDark ? "#71717a" : "#a1a1aa"}
                    className={cn(
                      "flex-1 rounded-xl",
                      isDark
                        ? "bg-zinc-800/80 text-white border-zinc-700"
                        : "bg-zinc-100 text-zinc-900 border-zinc-200"
                    )}
                  />
                  <Pressable
                    onPress={() => setSecureText(!secureText)}
                    className={cn(
                      "px-3.5 rounded-xl border items-center justify-center",
                      isDark
                        ? "bg-zinc-800 border-zinc-700 active:bg-zinc-700"
                        : "bg-zinc-100 border-zinc-200 active:bg-zinc-200"
                    )}
                  >
                    {secureText ? (
                      <Eye size={20} color={isDark ? "#a1a1aa" : "#71717a"} />
                    ) : (
                      <EyeOff size={20} color={isDark ? "#a1a1aa" : "#71717a"} />
                    )}
                  </Pressable>
                </View>
              </View>
            </View>
          </CardContent>

          <CardFooter className={cn("flex-col gap-2.5 px-6", isCompact ? "pb-5" : "pb-6")}>
            <Pressable
              onPress={() => signIn(email, password)}
              className="w-full bg-green-600 active:bg-green-700 rounded-xl py-3.5 items-center justify-center shadow-sm"
            >
              <Text className="text-white font-bold text-base">
                Login
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/(auth)/register")}
              className={cn(
                "w-full rounded-xl py-3.5 items-center justify-center border",
                isDark
                  ? "bg-zinc-800 border-zinc-700 active:bg-zinc-700"
                  : "bg-zinc-100 border-zinc-200 active:bg-zinc-200"
              )}
            >
              <Text className={cn("font-semibold text-base", isDark ? "text-zinc-200" : "text-zinc-800")}>
                Create an account
              </Text>
            </Pressable>
          </CardFooter>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
