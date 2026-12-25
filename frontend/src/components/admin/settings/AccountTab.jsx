import React from "react";
import DevicesCard from "@/components/settings/DevicesCard";
import PasswordCard from "@/components/settings/PasswordCard";
import ProfileCard from "@/components/settings/ProfileCard";

const AccountTab = () => (
  <>
    <ProfileCard />
    <PasswordCard />
    <DevicesCard />
  </>
);

export default AccountTab;
