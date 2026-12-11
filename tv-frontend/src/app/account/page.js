"use client";

import Link from "next/link";
import { UserProfile, Show } from "@clerk/nextjs";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

export default function AccountPage() {
  return (
    <div className="min-h-screen bg-[#09090f] text-white">
      <Sidebar />
      <main className="lg:ml-[245px]">
        <Header />
        <section className="px-5 py-10 md:px-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-violet-400">Profile settings</p>
          <h1 className="mb-8 text-4xl font-black">Your Account</h1>
          <Show when="signed-in">
            <UserProfile routing="hash" />
          </Show>
          <Show when="signed-out">
            <div className="max-w-xl rounded-2xl border border-white/10 bg-[#111218] p-8">
              <h2 className="text-xl font-bold">Sign in to FRAME</h2>
              <p className="mt-2 text-gray-400">Нэвтэрч профайлын тохиргоогоо удирдаарай.</p>
              <Link href="/sign-in" className="mt-6 inline-flex rounded-xl bg-violet-600 px-5 py-3 font-bold hover:bg-violet-500">Sign In</Link>
            </div>
          </Show>
        </section>
      </main>
    </div>
  );
}
