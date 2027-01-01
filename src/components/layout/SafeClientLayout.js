"use client";

import React from "react";
import ClientLayout from "./ClientLayout";
import WebPushPrompt from "@/components/common/WebPushPrompt";

export default function SafeClientLayout({
 children,
}) {
 return (
  <ClientLayout>
   {children}
   <WebPushPrompt />
  </ClientLayout>
 );
}
