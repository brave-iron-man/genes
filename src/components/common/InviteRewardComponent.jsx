import React from "react";
import { history } from "../../App";

const yao_img = require("../../image/invitation_gift.gif");
const InviteRewardComponent = props => {
  const inviteClick = () => {
    history.push("/invite");
  };
  return (
    <div
      style={{
        display: "block",
        marginRight: 15,
        cursor: "pointer",
        marginTop: -2,
        ...props.boxStyle
      }}
      onClick={inviteClick}
    >
      <img src={yao_img} style={{ width: "32px", height: "32px" }} />
      <span
        style={{
          color: props.isColor ? "#999999" : "#ffffff",
          opacity: 0.8,
          position: "relative",
          top: 5,
          marginLeft: 4
        }}
      >
        邀请有礼
      </span>
    </div>
  );
};

export default InviteRewardComponent;
