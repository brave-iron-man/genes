import React, { PureComponent } from "react";
import { Select, Popover, Tooltip } from "antd";
import { IconFont } from "./IconFontComponent";
import "../../style/analysisSetComponent";
import { renderOptionMethod } from "../../utils/tableMethods";

export default class AnalysisSetComponentNotDiff extends PureComponent {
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
    let { groupArr, planValue, planArr } = this.state;
    let type = Object.prototype.toString.call(this.props.treat_detail),
      treat_detail = this.props.treat_detail,
      compare_name = this.props.compare_name,
      compare_detail = this.props.compare_detail;
    if (this.props.treat_detail) {
      if (type === "[object Array]") {
        let keys = Object.keys(treat_detail[0]);
        let newArr = treat_detail[0][keys[0]];
        let groupArrOther = [];
        newArr.forEach(item => {
          let obj = {};
          obj["list"] = [];
          obj["group"] = Object.keys(item)[0];
          obj["status"] = true;
          groupArrOther.push(obj);
          item[Object.keys(item)[0]].forEach((items, index) => {
            let objs = {};
            objs["value"] = items;
            objs["status"] = true;
            obj["list"].push(objs);
          });
        });
        planValue = keys[0];
        groupArr = groupArrOther;
      } else {
        planValue = treat_detail.treat;
        groupArr = treat_detail.arr;
      }
    }

    return (
      <div>
        {treat_detail && (
          <div className="analysis-set-component">
            <div className="as-component-scheme">
              <span className="title">分组方案</span>
              <div className="asc-scheme-content">
                <Select
                  value={planValue}
                  className="ascs-content-select"
                  disabled={true}
                >
                  {planArr.map(value => {
                    return (
                      <Select.Option value={value} key={value}>
                        {value}
                      </Select.Option>
                    );
                  })}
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
              {groupArr !== undefined && (
                <span className="title">对应分组</span>
              )}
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
        )}
        {compare_detail && compare_detail.length > 0 && (
          <div className="element-detail">
            <span className="form-content-label input-label">比较方案</span>
            <Select value={compare_name} disabled={true}>
              {renderOptionMethod([])}
            </Select>
            <Tooltip title="比较方案及详情继承自分析数据记录，不可编辑">
              <div
                style={{
                  marginLeft: "10px",
                  cursor: "pointer",
                  color: "#cccccc",
                  display: "inline-block"
                }}
              >
                <IconFont icon="icon-doubt" />
              </div>
            </Tooltip>
            <div className="diff-exp-detail">
              {compare_detail.map((item, index) => {
                return <p key={index}>{item}</p>;
              })}
            </div>
          </div>
        )}
      </div>
    );
  }
}
