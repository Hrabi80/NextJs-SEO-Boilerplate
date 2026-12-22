"use client"

import { useState } from "react"
import {
  CSContentSwitcher,
  type CSContentSwitcherItem,
} from "@/components/ui/content-switcher"
import { CSHeading } from "@/components/ui/primitives/heading"
import { CSText } from "@/components/ui/primitives/text"

const items = [
  {
    value: "publishing",
    label: "نشر المحتوى بلغات متعددة وإدارة التحديثات من مكان واحد",
    tags: ["إدارة المحتوى", "المواقع متعددة اللغات"],
    panel: {
      title: "مساحة واحدة لفريق التحرير",
      description:
        "راجع المسودات وانشر صفحات موقعك واحتفظ بنسخ مترجمة متناسقة من المحتوى.",
      tone: "surface",
    },
  },
  {
    value: "reporting",
    label: "متابعة التقارير التشغيلية عبر أنظمة العمل المختلفة",
    tags: ["لوحات المعلومات", "تكامل الأدوات"],
    panel: {
      title: "التقارير التي يحتاج إليها فريقك",
      children: (
        <CSText tone="muted">
          اجمع المعلومات الأساسية من أدوات عملك في لوحة واحدة تسهل متابعتها.
        </CSText>
      ),
      tone: "surface",
    },
  },
] satisfies readonly CSContentSwitcherItem[]

export function ContentSwitcherRtlPreview() {
  const [value, setValue] = useState("publishing")

  return (
    <section
      aria-labelledby="rtl-switcher-title"
      lang="ar"
      dir="rtl"
      data-theme="dark"
      className="rounded-card bg-canvas p-5 text-fg sm:p-8"
    >
      <CSContentSwitcher
        label="أهداف المشروع"
        items={items}
        value={value}
        onValueChange={setValue}
        direction="navigationEnd"
        ratio="1:1"
        heading={
          <CSHeading id="rtl-switcher-title" size="h3">
            أولويات فريقك
          </CSHeading>
        }
        autoPlay={{
          playLabel: "تشغيل التبديل التلقائي",
          pauseLabel: "إيقاف التبديل التلقائي",
          showProgress: true,
        }}
      />
    </section>
  )
}
