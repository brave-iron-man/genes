import React, { Component } from "react";
import { Icon, Select, Tooltip, Popover } from "antd";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import "../../style/analysisSetCommonComponent";

// 分组方案
const GroupScheme = props => {
  const {
    planValue,
    planSelect,
    planArr,
    delHide,
    statisticsGroup,
    showNewGroup,
    link,
    intelligent
  } = props;
  return (
    <div className="group-scheme-component-style">
      <span
        className="gs-component-style-title"
        style={{
          color: intelligent ? "rgba(0, 0, 0, 0.6)" : "rgba(0, 0, 0, 0.4)"
        }}
      >
        分组方案
      </span>
      <div className="gs-component-scheme-content">
        <Select
          value={planValue}
          onChange={planSelect}
          className="gsc-scheme-content-select"
        >
          {!!planArr.length &&
            planArr.map((value, index) => (
              <Select.Option value={value} key={value}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}
                  className="gscs-content-select-wrapper"
                >
                  <span>{value}</span>
                  <Icon
                    type="delete"
                    className={`gscsc-select-wrapper-del${
                      delHide ? " hide" : ""
                    }`}
                    onClick={e => {
                      e.stopPropagation();
                      statisticsGroup(
                        value,
                        index === planArr.length - 1,
                        index
                      );
                    }}
                    style={{
                      cursor: "pointer",
                      // color: "#ccc"
                      color: index === planArr.length - 1 ? "#ccc" : "#53a9ff"
                    }}
                  />
                </div>
              </Select.Option>
            ))}
        </Select>
        <Tooltip title="新建分组方案">
          <div className="gsc-scheme-content-group" onClick={showNewGroup}>
            <IconFont icon="icon-add_group" />
          </div>
        </Tooltip>
        <Tooltip title="下载分组文件">
          <div
            className="gsc-scheme-content-download"
            onClick={() => {
              if (link) {
                location.href = link;
              } else {
                message.error("暂无分组文件！");
              }
            }}
          >
            <IconFont icon="icon-line_download" />
          </div>
        </Tooltip>
      </div>
    </div>
  );
};

// 对应分组
const CorrespondGroup = props => {
  const {
    groupArr,
    groupFn,
    groupSubset,
    intelligent,
    intelligentDisabled,
    intelligentEntry
  } = props;
  return (
    <div
      className={`correspong-group-component-style${
        groupArr.length ? "" : " hide"
      }`}
      style={{
        alignItems:
          intelligent || intelligentDisabled || intelligentEntry
            ? "baseline"
            : "center"
      }}
    >
      <span
        className={`cg-component-style-title ${
          intelligent || intelligentDisabled || intelligentEntry
            ? " cg-component-style-title--intelligent"
            : ""
        }`}
      >
        对应分组
      </span>
      <div>
        <ul
          className={`${
            intelligent || intelligentDisabled
              ? " cg-component-style-ul--intelligent"
              : intelligentEntry
              ? " cg-component-style-ul--intelligentEntry"
              : " cg-component-style-ul"
          }${
            intelligent
              ? groupArr.length >= 8
                ? " cgc-style-ul-scroll--intelligent"
                : " "
              : intelligentDisabled
              ? groupArr.length >= 20
                ? " cgc-style-ul-scroll--intelligentDisabled"
                : ""
              : intelligentEntry
              ? groupArr.length >= 10
                ? " cgc-style-ul-scroll--intelligentEntry"
                : ""
              : groupArr.length >= 12
              ? " cgc-style-ul-scroll"
              : " "
          }`}
        >
          {!!groupArr.length &&
            groupArr.map((item, i) => (
              <Popover
                key={item.group}
                overlayClassName="cg-component-style-popover"
                content={
                  <ul className="cgc-style-popover-ul">
                    {item &&
                      !!item.list.length &&
                      item.list.map((child, j) => (
                        <li
                          className={`cgcs-popover-ul-li${
                            child.status ? " cgcs-popover-ul-li--active" : ""
                          }`}
                          onClick={() =>
                            groupSubset && groupSubset(child.status, i, j)
                          }
                          key={child.value}
                        >
                          {child.value}
                        </li>
                      ))}
                  </ul>
                }
                placement="bottom"
              >
                <li
                  className={`cgc-style-ul-li${
                    item.status ? " cgc-style-ul-li--active" : ""
                  }`}
                  onClick={() => groupFn && groupFn(item.status, i)}
                >
                  <div className="cgcs-ul-li-txt">{item.group}</div>
                  <div
                    className={`cgcs-ul-li-triangle${
                      item.status ? "" : " hide"
                    }`}
                  ></div>
                  <div
                    className={`cgcs-ul-li-check${item.status ? "" : " hide"}`}
                  ></div>
                </li>
              </Popover>
            ))}
        </ul>
      </div>
    </div>
  );
};

export { GroupScheme, CorrespondGroup };
