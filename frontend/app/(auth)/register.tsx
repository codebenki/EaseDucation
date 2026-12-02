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
import { UserRound } from "lucide-react-native";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, Pressable, ScrollView, View } from "react-native";

import { authService } from "@/services/auth.service";
import { useRouter } from "expo-router";
import { cn } from "@/constants/utils";

export default function Register() {
  const colorScheme = useColorScheme() ?? "light";
  const isDark = colorScheme === "dark";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");

  const router = useRouter();

  async function register() {
    try {
      await authService.register(
        email,
        password,
        firstName,
        middleName,
        lastName
      );
      Alert.alert("Success", "Confirmation link has been sent to your email!");
      router.replace("/(auth)/login");
    } catch (error: any) {
      Alert.alert("Error", error.message);
    }

    setEmail("");
    setPassword("");
    setFirstName("");
    setMiddleName("");
    setLastName("");
  }

  return (
    <KeyboardAvoidingView
      className={cn("flex-1 justify-center items-center p-6", isDark ? "bg-black" : "bg-white")}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", alignItems: "center", width: "100%" }}
        showsVerticalScrollIndicator={false}
      >
        <Card
          className={cn(
            "w-full max-w-[400px] rounded-2xl border p-0 overflow-hidden my-auto",
            isDark ? "bg-zinc-900 border-zinc-800" : "bg-white border-zinc-200"
          )}
        >
          <CardHeader className="items-center px-6 pt-6 pb-2">
            <View
              className={cn(
                "items-center justify-center rounded-full border mb-3 p-4 mt-2",
                isDark ? "bg-zinc-800 border-zinc-700" : "bg-zinc-100 border-zinc-200"
              )}
            >
              <UserRound size={46} color={isDark ? "#a1a1aa" : "#71717a"} />
            </View>
            <Text
              className={cn("text-center font-bold text-xl mb-1", isDark ? "text-white" : "text-zinc-900")}
            >
              Create account
            </Text>
            <Text className={cn("text-center text-sm", isDark ? "text-zinc-400" : "text-zinc-500")}>
              Join EaseDucation
            </Text>
          </CardHeader>

          <CardContent className="px-6 py-4">
            <View className="gap-3.5">
              {[
                { label: "Email", id: "email", value: email, setter: setEmail, placeholder: "user@example.com", autoComplete: "email" as const },
                { label: "Password", id: "password", value: password, setter: setPassword, placeholder: "••••••••", secure: true },
                { label: "First Name", id: "first_name", value: firstName, setter: setFirstName, placeholder: "John" },
                { label: "Middle Name", id: "middle_name", value: middleName, setter: setMiddleName, placeholder: "Mike" },
                { label: "Last Name", id: "last_name", value: lastName, setter: setLastName, placeholder: "Doe" },
              ].map((field) => (
                <View key={field.id} className="gap-1.5">
                  <Label htmlFor={field.id} className={isDark ? "text-zinc-200" : "text-zinc-700"}>
                    {field.label}
                  </Label>
                  <Input
                    id={field.id}
                    value={field.value}
                    autoComplete={field.autoComplete}
                    secureTextEntry={field.secure}
                    onChangeText={(text) => field.setter(text)}
                    placeholder={field.placeholder}
                    placeholderTextColor={isDark ? "#71717a" : "#a1a1aa"}
                    className={cn(
                      "rounded-xl",
                      isDark
                        ? "bg-zinc-800/80 text-white border-zinc-700"
                        : "bg-zinc-100 text-zinc-900 border-zinc-200"
                    )}
                  />
                </View>
              ))}
            </View>
          </CardContent>

          <CardFooter className="flex-col gap-2.5 px-6 pb-6">
            <Pressable
              onPress={register}
              className="w-full bg-green-600 active:bg-green-700 rounded-xl py-3.5 items-center justify-center shadow-sm"
            >
              <Text className="text-white font-bold text-base">
                Register
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.replace("/(auth)/login")}
              className={cn(
                "w-full rounded-xl py-3.5 items-center justify-center border",
                isDark
                  ? "bg-zinc-800 border-zinc-700 active:bg-zinc-700"
                  : "bg-zinc-100 border-zinc-200 active:bg-zinc-200"
              )}
            >
              <Text className={cn("font-semibold text-base", isDark ? "text-zinc-200" : "text-zinc-800")}>
                Already have an account? Sign in
              </Text>
            </Pressable>
          </CardFooter>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
