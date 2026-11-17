"use client";
import { useParams } from "next/navigation";
import React from "react";

function VerifyPage() {
  const { mode } = useParams<{ mode: string }>();

  return <div>VerifyPage {mode}</div>;
}

export default VerifyPage;
