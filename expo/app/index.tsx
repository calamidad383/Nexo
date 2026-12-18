import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

// The same launch route and connection states the web panel shows; none of it is sample activity.
const steps = [
  { title: "Diseña tu primer plan", state: "Disponible en tu cuenta", ready: true },
  { title: "Prepara tu servidor", state: "NEXO necesita permisos de gestión", ready: false },
  { title: "Activa los pagos", state: "Sin precios ni PayPal confirmados", ready: false },
  { title: "Publica tus aplicaciones", state: "Sin instaladores todavía", ready: false },
] as const;

const connections = [
  { name: "GitHub", detail: "calamidad383 / Nexo", state: "Verificado", ready: true },
  { name: "Discord", detail: "NEXO en Calamidad383", state: "Limitado", ready: false },
  { name: "PayPal", detail: "Cobros sin conectar", state: "Pendiente", ready: false },
] as const;

const HERO_HEIGHT = 300;

export default function LaunchScreen() {
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const readyCount = steps.filter((step) => step.ready).length;

  return (
    <View className="flex-1 bg-background">
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + space.pause }}>
        <View style={{ height: HERO_HEIGHT }}>
          <Image
            source={require("../assets/ecosystem.jpg")}
            contentFit="cover"
            contentPosition="right"
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
            accessibilityLabel="Anillos de cristal azul que representan el ecosistema"
          />
          <LinearGradient
            colors={["rgba(10,18,38,0.15)", "rgba(10,18,38,0.55)", colors.background]}
            locations={[0, 0.55, 1]}
            style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
          />
          <View className="flex-1 justify-between px-margin" style={{ paddingTop: insets.top + space.item }}>
            <Text className="text-[13px] font-semibold tracking-[2px] text-foreground">LICENSEHUB 565</Text>
            <View>
              <Text className="text-[34px] font-bold leading-[40px] text-foreground">Tu lanzamiento</Text>
              <Text className="mt-inline text-[17px] leading-[22px] text-muted-foreground">
                {readyCount} de {steps.length} pasos listos
              </Text>
            </View>
          </View>
        </View>

        <View style={readable} className="px-margin">
          <View className="mt-group">
            {steps.map((step, index) => (
              <View key={step.title} className="min-h-[64px] flex-row items-center gap-item">
                {step.ready ? (
                  <SymbolView {...symbolProps("checkmark.circle.fill")} size={30} tintColor={colors.primary} />
                ) : (
                  <View className="h-[30px] w-[30px] items-center justify-center rounded-full border-hairline border-muted-foreground">
                    <Text className="text-[13px] font-semibold text-muted-foreground">{index + 1}</Text>
                  </View>
                )}
                <View className={index < steps.length - 1 ? "flex-1 border-b-hairline border-border py-item" : "flex-1 py-item"}>
                  <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{step.title}</Text>
                  <Text className="text-[15px] leading-[20px] text-muted-foreground">{step.state}</Text>
                </View>
              </View>
            ))}
          </View>

          <Text className="mb-item mt-pause text-[22px] font-bold leading-[28px] text-foreground">Conexiones</Text>
          <View className="rounded-card bg-card px-inset">
            {connections.map((connection, index) => (
              <View
                key={connection.name}
                className={index < connections.length - 1 ? "min-h-[64px] flex-row items-center gap-item border-b-hairline border-border py-item" : "min-h-[64px] flex-row items-center gap-item py-item"}
              >
                <View className="flex-1">
                  <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{connection.name}</Text>
                  <Text className="text-[15px] leading-[20px] text-muted-foreground">{connection.detail}</Text>
                </View>
                <Text className={connection.ready ? "text-[15px] font-semibold text-primary" : "text-[15px] text-muted-foreground"}>
                  {connection.state}
                </Text>
              </View>
            ))}
          </View>

          <Text className="mt-group text-[13px] leading-[18px] text-muted-foreground">
            Sin cobros activos. Tus planes y tu perfil se gestionan con tu cuenta en el panel web.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
