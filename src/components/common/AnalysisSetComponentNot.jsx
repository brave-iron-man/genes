import React, { PureComponent } from "react";
import { Select, Popover, Tooltip } from "antd";
import { IconFont } from "./IconFontComponent";
import "../../style/analysisSetComponent";
import { groupTranform } from "../../utils/utils";

export default class AnalysisSetComponentNot extends PureComponent {
  constructor(props) {
    super(props);
    this.state = {
      base_record: "",
      planValue: "",
      planArr: [],
      groupArr: []
    };
  }

  render() {
    let { groupArr, planArr, planValue } = this.state;
    let { base_record, treat_detail } = this.props;
    if (base_record === "origin") {
      let keyArr = [];
      treat_detail.forEach(item => {
        keyArr.push(Object.keys(item)[0]);
      });
      let list = groupTranform(treat_detail[0]);
      planValue = keyArr[0];
      groupArr = list ? list : [];
    } else {
      groupArr = treat_detail ? treat_detail.arr : [];
      planValue = treat_detail ? treat_detail.treat : "";
    }
    return (
      <div className="analysis-set-component">
        <div className="as-component-scheme">
          <span className="title">分组方案</span>
          <div className="asc-scheme-content">
            <Select
              value={planValue}
              className="ascs-content-select"
              disabled={true}
            >
              {!!planArr.length &&
                planArr.map((value, index) => (
                  <Select.Option value={value} key={value}>
                    {value}
                  </Select.Option>
                ))}
            </Select>
            <Tooltip title="分组方案及详情继承自分析数据记录，不可编辑">
              <div
                style={{
                  marginLeft: "10px",
                  cursor: "pointer",
                  color: "#cccccc"
                }}
              >
                <IconFont icon="icon-doubt" />
              </div>
            </Tooltip>
          </div>
        </div>
        <div
          className={`as-component-group${
            groupArr !== undefined && (groupArr.length ? "" : " hide")
          }`}
        >
          {groupArr !== undefined && <span className="title">对应分组</span>}
          <div>
            <ul
              className={`asc-group-ul${
                groupArr !== undefined &&
                (groupArr.length >= 12 ? " asc-group-ul-scroll" : " ")
              }`}
            >
              {groupArr !== undefined &&
                !!groupArr.length &&
                groupArr.map((item, i) => (
                  <Popover
                    key={item.group}
                    overlayClassName="analysis-set-overlay"
                    content={
                      <ul className="analysis-set-popover">
                        {item &&
                          !!item.list.length &&
                          item.list.map((child, j) => (
                            <li
                              className={`as-popover-li${
                                child.status ? " as-popover-li-active" : ""
                              }`}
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
                      className={`ascg-ul-li${
                        item.status ? " ascg-ul-li-active" : ""
                      }`}
                    >
                      <div className="ascgu-li-txt">{item.group}</div>
                      <div
                        className={`ascgu-li-triangle${
                          item.status ? "" : " hide"
                        }`}
                      ></div>
                      <div
                        className={`ascgu-li-check${
                          item.status ? "" : " hide"
                        }`}
                      ></div>
                    </li>
                  </Popover>
                ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }
}
