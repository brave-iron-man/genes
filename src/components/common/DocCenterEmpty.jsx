import React from "react";
const style = {
  txt: {
    display: "inline-block",
    width: 101,
    height: 40,
    lineHeight: "40px",
    textAlign: "center",
    fontWeight: 600,
    fontSize: 16,
    cursor: "pointer",
    marginTop: 21,
    color: "#fff"
  }
};
const DocCenterEmpty = props => {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100%"
      }}
      className="doc-center-empty"
    >
      <div style={{ textAlign: "center" }}>
        <img
          src={require("./../../image/add_document.png")}
          className="dc-empty-img"
          alt="img"
          style={{ display: "block" }}
        />
        <div
          style={style.txt}
          onClick={props.createDoc}
          className="linear-gradient-btn-hover dc-empty-txt"
        >
          添加文档
        </div>
      </div>
    </div>
  );
};
export default DocCenterEmpty;
