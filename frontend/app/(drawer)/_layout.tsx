import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, useColorScheme, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Drawer } from "expo-router/drawer";
import { useRouter, usePathname } from "expo-router";
import { supabase } from "../../services/supabase.service";
import { MessageCircle, LogOut, Clock } from "lucide-react-native";
import { cn } from "@/constants/utils";

interface Thread {
  id: string;
  title: string;
}

function CustomSidebar(props: any) {
  const [threads, setThreads] = useState<Thread[]>([]);
  const router = useRouter();
  const pathname = usePathname();
  const colorScheme = useColorScheme() ?? "dark";
  const insets = useSafeAreaInsets();

  const isDark = colorScheme === "dark";

  useEffect(() => {
    const fetchThreads = async () => {
      const { data } = await supabase
        .from("threads")
        .select("id, title")
        .order("created_at", { ascending: false });
      if (data) setThreads(data as Thread[]);
    };
    fetchThreads();
  }, [pathname]);

  const NavItem = ({
    label,
    icon: Icon,
    route,
  }: {
    label: string;
    icon: any;
    route: string;
  }) => {
    const isActive = pathname === route;

    return (
      <Pressable
        onPress={() => router.push(route as any)}
        className={cn(
          "rounded-xl mx-2 my-0.5",
          isActive ? (isDark ? "bg-zinc-800" : "bg-zinc-200") : "active:bg-zinc-500/10"
        )}
      >
        <View className="flex-row items-center gap-3.5 px-4 py-3.5">
          <Icon
            color={isActive ? (isDark ? "#ffffff" : "#111111") : (isDark ? "#a1a1aa" : "#71717a")}
            size={22}
          />
          <Text
            className={cn(
              "font-medium text-base leading-6",
              isActive
                ? isDark ? "text-white font-semibold" : "text-zinc-900 font-semibold"
                : isDark ? "text-zinc-400" : "text-zinc-600"
            )}
          >
            {label}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View
      className={cn(
        "flex-1 px-2",
        isDark ? "bg-zinc-950" : "bg-zinc-50"
      )}
      style={{
        paddingTop: Math.max(insets.top, 16) + 12,
        paddingBottom: Math.max(insets.bottom, 16),
      }}
    >
      {/* 1. Main Navigation */}
      <View className="mb-1">
        <NavItem
          label="New Chat"
          icon={MessageCircle}
          route="/(drawer)/(tabs)/chat"
        />
      </View>

      <View className={cn("mx-4 my-2 h-[1px]", isDark ? "bg-zinc-800" : "bg-zinc-200")} />

      {/* 2. Chat History */}
      <View className="flex-row items-center px-6 py-2.5">
        <Clock color={isDark ? "#71717a" : "#a1a1aa"} size={14} />
        <Text className={cn("font-bold text-xs ml-2 tracking-widest uppercase", isDark ? "text-zinc-500" : "text-zinc-400")}>
          Recent History
        </Text>
      </View>

      <FlatList
        data={threads}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              router.push({
                pathname: "/(drawer)/(tabs)/thread/[id]",
                params: { id: item.id },
              });
            }}
            className="mx-2 px-6 py-3.5 rounded-xl active:bg-zinc-500/10"
          >
            <Text
              className={cn("text-base", isDark ? "text-zinc-300" : "text-zinc-700")}
              numberOfLines={1}
            >
              {item.title || "Untitled Conversation"}
            </Text>
          </Pressable>
        )}
      />

      {/* 3. Footer Section */}
      <View
        className={cn("mt-auto pt-2 border-t", isDark ? "border-zinc-800" : "border-zinc-200")}
      >
        <NavItem label="Logout" icon={LogOut} route="/(drawer)/(tabs)/logout" />
      </View>
    </View>
  );
}

export default function DrawerLayout() {
  const colorScheme = useColorScheme() ?? "dark";
  const { width } = useWindowDimensions();
  const isDark = colorScheme === "dark";

  return (
    <Drawer
      drawerContent={(props) => <CustomSidebar {...props} />}
      screenOptions={{
        headerShown: true,
        headerTitle: "EaseDucation",
        headerStyle: {
          backgroundColor: isDark ? "#121212" : "#ffffff",
        },
        headerTintColor: isDark ? "#ffffff" : "#111111",
        drawerStyle: { width: Math.min(width * 0.8, 340) },
        overlayColor: "rgba(0,0,0,0.5)",
      }}
    >
      <Drawer.Screen name="(tabs)" options={{ drawerLabel: "App" }} />
    </Drawer>
  );
}
