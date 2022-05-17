import React from "react";
import { Icon, Collapse } from "antd";
const { Panel } = Collapse;

const customPanelStyle = {
  border: 0,
  overflow: "hidden",
  fontSize: "14px",
  fontFamily: "PingFang",
  fontWeight: "bold",
  color: "rgba(0,0,0,0.6)",
  width: "98%"
};

const CollapseComponent = props => {
  const pathname = window.location.pathname.split("/")[1];
  return (
    <Collapse
      bordered={false}
      defaultActiveKey={pathname == "bsaAnalysisProcess" ? [1, 2] : []}
      expandIcon={({ isActive }) => (
        <Icon type="caret-right" rotate={isActive ? 90 : 0} />
      )}
    >
      {props.collapseData &&
        props.collapseData.map((items, index) => {
          return (
            <Panel
              header={items.title}
              key={index + 1}
              style={customPanelStyle}
            >
              {items.content.constructor === Array &&
                items.content.map(data1 => {
                  return (
                    <div
                      className="collapse-content-details"
                      style={{ marginBottom: "5px" }}
                      key={data1}
                    >
                      {data1}
                    </div>
                  );
                })}
              {items.content.constructor === Object && (
                <div>
                  <div
                    className="collapse-content-details"
                    style={{ marginBottom: "10px" }}
                  >
                    <span
                      className="text-tips"
                      style={{ marginBottom: "10px" }}
                    >
                      i
                    </span>
                    图注：
                    {items.content.graphic_annotation.constructor === Array &&
                      items.content.graphic_annotation.map(data2 => {
                        return (
                          <div style={{ marginBottom: "5px" }} key={data2}>
                            {data2}
                          </div>
                        );
                      })}
                    {items.content.graphic_annotation.constructor === String &&
                      (items.content.graphic_annotation === "无" ? (
                        items.content.graphic_annotation
                      ) : (
                        <div>{items.content.graphic_annotation}</div>
                      ))}
                  </div>
                  <div className="collapse-content-details">
                    <span
                      className="text-tips"
                      style={{ marginBottom: "10px" }}
                    >
                      i
                    </span>
                    表注：
                    {items.content.table_notes.constructor === Array &&
                      items.content.table_notes.map(data2 => {
                        if (props.isTrans) {
                          return (
                            <div
                              style={{
                                marginBottom: "5px",
                                paddingLeft: "0px"
                              }}
                              key={data2}
                            >
                              {data2}
                            </div>
                          );
                        } else {
                          return (
                            <div style={{ marginBottom: "5px" }} key={data2}>
                              {data2}
                            </div>
                          );
                        }
                      })}
                    {items.content.table_notes.constructor === String &&
                      (items.content.table_notes === "无" ? (
                        items.content.table_notes
                      ) : (
                        <div>{items.content.table_notes}</div>
                      ))}
                  </div>
                </div>
              )}

              {items.content.constructor === String && (
                <div className="collapse-content-details">{items.content}</div>
              )}
            </Panel>
          );
        })}
    </Collapse>
  );
};

export default CollapseComponent;
