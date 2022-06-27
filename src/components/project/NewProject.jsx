import React, {
  useState,
  Fragment,
  useEffect,
  useCallback,
  useLayoutEffect
} from "react";
import { Select, Input, message } from "antd";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import { MultiEmailComponent } from "./../common/plotCommon/PlotComponent";
import { RadioWordwrap } from "./../common/analysisCommon/FormComponent";
import api from "../../fetch/manageApi";
import { history } from "../../App";
import {
  handleFetchGet,
  handleFetchPost,
  handleFetchPostJson
} from "../../request/request";
import { emailRe, userLenRe, reD } from "../../utils/utils";
import "../../style/newProject";
const { Option } = Select;
const { TextArea } = Input;

const SelectComponent = props => {
  if (props.type === "editor" && props.name === "account") return "";
  return (
    <Fragment>
      <div className="npu-li-title">{props.txt}</div>
      <Select
        value={props.value}
        disabled={props.disabled}
        className="npu-li-select"
        onChange={value => props.select(value, props.name)}
      >
        {props.arr.length &&
          props.arr.map((item, index) => (
            <Option
              key={item.name ? item.name : item.support}
              value={item.name ? item.name : item.support}
            >
              {item.name ? item.name : item.support}
            </Option>
          ))}
      </Select>
    </Fragment>
  );
};
const InputComponent = props => {
  return (
    <Fragment>
      <div className="npu-li-title">
        <span className="npul-title-require">*</span>
        {props.txt}
      </div>
      <Input
        className="npu-li-input"
        value={props.value}
        placeholder={props.placeholder}
        onChange={e => props.input(e, props.name)}
      />
    </Fragment>
  );
};
const TextAreaComponent = props => {
  return (
    <Fragment>
      <div className="npu-li-title">{props.txt}</div>
      <div style={{ position: "relative" }}>
        <TextArea
          className="npu-li-textarea"
          value={props.value}
          onChange={e => props.textarea(e, props.name)}
        />
        <div className="npu-li-number">
          {props.value ? props.value.length : 0} / 32
        </div>
      </div>
    </Fragment>
  );
};

const radioArr = [
  {
    name: "否",
    value: false
  },
  {
    name: "是",
    value: true
  }
];
const supportArr =
  location.origin === "https://www.genescloud.cn"
    ? [
        { name: "多样性技术支持", value: "md_support" },
        { name: "转录组技术支持", value: "trans_support" },
        { name: "基因组技术支持", value: "genome_support" }
      ]
    : [
        { name: "多样性测试技术支持", value: "mdexp_support" },
        { name: "开发测试技术支持", value: "test_support" },
        { name: "转录组测试技术支持", value: "trexp_support" },
        { name: "基因组测试技术支持", value: "gexp_support" }
      ];
const arr = [
  {
    txt: "选择产品类别",
    type: "select",
    name: "product",
    class: "np-ul-li"
  },
  {
    txt: "项目名称",
    type: "input",
    name: "project",
    class: "np-ul-li",
    placeholder: "最多输入16个字符"
  },
  {
    txt: "项目描述",
    type: "textarea",
    name: "describe",
    class: "np-ul-li--textarea"
  },
  {
    txt: "平台用户名",
    type: "input",
    name: "name",
    class: "np-ul-li"
  },
  {
    txt: "用户姓名",
    type: "input",
    name: "full_name",
    class: "np-ul-li"
  },
  {
    txt: "客户单位",
    type: "input",
    name: "user_company",
    class: "np-ul-li"
  },
  {
    txt: "用户邮箱",
    type: "input",
    name: "email",
    class: "np-ul-li"
  },
  {
    txt: "销售邮箱",
    type: "input",
    name: "sales_mail",
    class: "np-ul-li"
  },
  {
    txt: "合同编号",
    type: "input",
    name: "contract",
    class: "np-ul-li"
  },
  {
    txt: "开题单号",
    type: "input",
    name: "opening",
    class: "np-ul-li"
  },
  {
    txt: "补充分析",
    type: "radio",
    name: "is_supply",
    class: "np-ul-li"
  },
  {
    txt: "技术支持类型",
    type: "select",
    name: "account",
    class: "np-ul-li"
  },
  {
    txt: "技术支持",
    type: "select",
    name: "technique",
    class: "np-ul-li"
  },
  {
    txt: "运营审核人",
    type: "select",
    name: "operate",
    class: "np-ul-li"
  },
  {
    txt: "备注信息",
    type: "textarea",
    name: "info",
    class: "np-ul-li--textarea"
  }
];
// 运营审核人
const auditObj = {
  MD: [
    {
      name: "付玉莹"
    },
    {
      name: "徐西玉"
    },
    {
      name: "马培培"
    },
    {
      name: "陈元美"
    },
    {
      name: "李天然"
    },
    {
      name: "焦秋实"
    },
    {
      name: "康兴宇"
    }
  ],
  TR: [
    { name: "徐晶晶" },
    { name: "马培培" },
    // { name: "陈元美" },
    // { name: "李天然" },
    // { name: "鲁甜" },
    { name: "陈晓婷" },
    { name: "王杰" }
    // { name: "焦秋实" },
    // { name: "康兴宇" }
  ],
  BS: [{ name: "张林君" }]
};
const NewProject = props => {
  const state = props.location.state;

  const [click, setClick] = useState(true);
  const [group, setGroup] = useState(
    state.type === "editor" ? state.product_en_class : ""
  );
  const [product, setProduct] = useState(
    state.type === "editor" ? state.product_class : ""
  );
  const [accEnname, setAccEnname] = useState("");
  const [account, setAccount] = useState(
    state.type === "editor" ? state.support_account : "请选择"
  );
  const [technique, setTechnique] = useState(
    state.type === "editor" ? state.tech_support : "请选择"
  );
  const [operate, setOperate] = useState(
    state.type === "editor" ? state.operator : "请选择"
  );
  // const [accArr, setAccArr] = useState(JSON.parse(JSON.stringify(accountArr)));
  const [accArr, setAccArr] = useState(supportArr);

  const [proArr, setProArr] = useState([]);
  const [tecArr, setTecArr] = useState([]);
  // const [auditObj, setAuditArr] = useState([]);
  const [opeArr, setOpeArr] = useState([]);

  const [project, setProject] = useState(
    state.type === "editor" ? state.project_name : ""
  );
  const [name, setName] = useState(
    state.type === "editor" ? state.project_user : ""
  );
  const [email, setEmail] = useState(
    state.type === "editor" ? state.email : ""
  );
  const [sales_mail, setSalesMail] = useState(
    state.type === "editor" ? state.sales_mail : ""
  );
  const [contract, setContract] = useState(
    state.type === "editor" ? state.contract_id : ""
  );
  const [opening, setOpening] = useState(
    state.type === "editor" ? state.iproject_id : ""
  );

  const [is_supply, setIsSupply] = useState(
    state.type === "editor" ? state.is_supply : false
  );

  const [full_name, setFullName] = useState(
    state.type === "editor" ? state.full_name : ""
  );

  const [user_company, setUserCompany] = useState(
    state.type === "editor" ? state.user_company : ""
  );

  const [emailList, setEmailList] = useState(
    state.type === "editor"
      ? state.sales_mail
        ? state.sales_mail.split(";")
        : []
      : []
  );

  const [proErr, setProErr] = useState("");
  const [nameErr, setNameErr] = useState("");
  const [fullNameErr, setFullNameErr] = useState("");
  const [userCompanyErr, setUserCompanyErr] = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [salesMailErr, setSalesMailErr] = useState("");
  const [conErr, setConErr] = useState("");
  const [openingErr, setOpeningErr] = useState("");
  const [accErr, setAccErr] = useState("");
  const [tecErr, setTecErr] = useState("");
  const [opeErr, setOpeErr] = useState("");

  const [describe, setDescribe] = useState(
    state.type === "editor" ? state.project_intro : ""
  );
  const [info, setInfo] = useState(
    state.type === "editor" ? state.operator_note : ""
  );
  useEffect(() => {
    handleFetchGet(api.analysis_app)
      .then(res => {
        if (res.data.code === 2000) {
          setProArr(res.data.content);
          setGroup(res.data.content[0].en_name);
          if (state.type === "new") {
            setProduct(res.data.content[0].name);
            // setOpeArr(auditObj[res.data.content[0].en_name]);
          }
        }
      })
      .catch(err => {});
  }, []);
  useEffect(() => {
    if (!product) return;
    // 技术支持
    handleFetchPost(api.tech_support, { group: group })
      .then(res => {
        if (res.data.code === 2000) {
          // console.log(res.data);
          // return false;
          setTecArr(res.data.support);
          setOpeArr(res.data.operator);
          // setTechnique(res.data.content[0].support);
        }
      })
      .catch(err => {});
  }, [product]);
  useEffect(() => {
    if (!name) return;
    if (userLenRe.test(name) && !reD.test(name)) {
      handleFetchGet(api.userunique + name)
        .then(res => {
          if (res.data.code === 2000) {
            if (res.data.user_count) {
              setNameErr("");
            } else {
              setNameErr("数据库中没有该用户！");
            }
          }
        })
        .catch(err => {});
    } else {
      setNameErr("请输入正确的平台用户名！");
    }
  }, [name]);
  // 产品类别、技术、运营
  const select = (value, type) => {
    if (type === "product") {
      setProduct(value);
      setOperate("请选择");
      setTechnique("请选择");
      let index = proArr.findIndex((val, index) => {
        return val.name === value;
      });
      setGroup(proArr[index].en_name);
      // setOpeArr(auditObj[proArr[index].en_name]);
    } else if (type === "account") {
      setAccErr("");
      setAccount(value);
      let index = accArr.findIndex((val, index) => {
        return val.name === value;
      });
      setAccEnname(accArr[index].value);
    } else if (type === "technique") {
      setTecErr("");
      setTechnique(value);
    } else {
      setOpeErr("");
      setOperate(value);
    }
  };
  // 输入框
  const input = (e, type) => {
    if (type === "project") {
      setProErr("");
      if (e.target.value.length <= 16) {
        setProject(e.target.value);
      }
    } else if (type === "name") {
      setName(e.target.value);
    } else if (type === "full_name") {
      setFullNameErr("");
      setFullName(e.target.value);
    } else if (type === "user_company") {
      setUserCompanyErr("");
      setUserCompany(e.target.value);
    } else if (type === "email") {
      if (emailRe.test(e.target.value)) {
        setEmailErr("");
      } else {
        setEmailErr("请输入正确的用户邮箱！");
      }
      setEmail(e.target.value);
    }
    // else if (type === "sales_mail") {
    //   if (emailRe.test(e.target.value)) {
    //     setSalesMailErr("");
    //   } else {
    //     setSalesMailErr("请输入正确的销售邮箱！");
    //   }
    //   setSalesMail(e.target.value);
    // }
    else if (type === "contract") {
      setConErr("");
      setContract(e.target.value.replace(/\s/g, ""));
    } else {
      setOpeningErr("");
      setOpening(e.target.value.replace(/\s/g, ""));
    }
  };

  const radioChange = (value, type) => {
    setIsSupply(value);
  };

  // 描述和备注
  const textarea = (e, type) => {
    if (type === "describe") {
      if (e.target.value.length <= 32) {
        setDescribe(e.target.value);
      }
    } else {
      if (e.target.value.length <= 32) {
        setInfo(e.target.value);
      }
    }
  };

  const salesMailCallback = arr => {
    setSalesMailErr("");
    if (arr) {
      setSalesMail(arr.join(";"));
    }
  };

  // 确定
  const sure = () => {
    if (
      !project ||
      !name ||
      !full_name ||
      !user_company ||
      (name && nameErr) ||
      !emailRe.test(email) ||
      !sales_mail ||
      // !emailRe.test(sales_mail) ||
      // !email ||
      // (email && emailErr) ||
      !contract ||
      !opening ||
      technique === "请选择" ||
      operate === "请选择" ||
      account === "请选择"
    ) {
      if (!project) {
        setProErr("请输入项目名称！");
      }
      if (!name) {
        setNameErr("请输入平台用户名！");
      }
      if (!full_name) {
        setFullNameErr("请输入客户姓名！");
      }
      if (!user_company) {
        setUserCompanyErr("请输入客户单位！");
      }
      if (!email) {
        setEmailErr("请输入用户邮箱！");
      }
      if (!sales_mail) {
        setSalesMailErr("请输入销售邮箱！");
      }
      if (!contract) {
        setConErr("请输入合同编号！");
      }
      if (!opening) {
        setOpeningErr("请输入开题单号！");
      }
      if (technique === "请选择") {
        setTecErr("请选择技术支持！");
      }
      if (operate === "请选择") {
        setOpeErr("请选择运营审核人！");
      }
      if (account === "请选择" && state.type !== "editor") {
        setAccErr("请选择技术支持类型");
      }
      return;
    } else {
      if (!click) return;
      setClick(false);
      const params = {
        project_name: project,
        contract_id: contract,
        iproject_id: opening,
        project_intro: describe,
        username: name,
        email: email,
        is_supply: is_supply,
        full_name: full_name,
        user_company: user_company,
        sales_mail: sales_mail,
        operator: operate,
        operator_note: info,
        tech_support: technique
      };

      if (state.type === "editor") {
        handleFetchPostJson(api.update, {
          ...params,
          project_id: state.project_id
        })
          .then(res => {
            if (res.data.code === 2000) {
              message.success("编辑成功！", 1.5, () => {
                history.push("/project/projectManage/operate");
              });
            } else {
              setClick(true);
              message.error("编辑失败！", 1.5);
            }
          })
          .catch(err => {
            setClick(true);
          });
      } else {
        handleFetchPostJson(api.project, {
          ...params,
          group: group,
          support_account: accEnname
        })
          .then(res => {
            if (res.data.code === 2000) {
              message.success("创建成功！", 1.5, () => {
                history.push("/project/projectManage/operate");
              });
            } else {
              setClick(true);
              message.error("创建失败！", 1.5);
            }
          })
          .catch(err => {
            setClick(true);
          });
      }
    }
  };
  return (
    <div className="new-project">
      <div className="new-project-bread">
        <BreadcrumbOwn breadcrumb={props.location.state.bread} />
      </div>
      <div className="new-project-title">{props.location.state.bread[2]}</div>
      <ul className="new-project-ul">
        {arr.map((item, index) => (
          <Fragment key={item.txt}>
            <li className={`${item.class}`}>
              {item.type === "select" ? (
                <SelectComponent
                  txt={item.txt}
                  select={select}
                  type={state.type}
                  name={item.name}
                  disabled={
                    item.name === "product" && state.type === "editor"
                      ? true
                      : false
                  }
                  arr={
                    item.name === "product"
                      ? proArr
                      : item.name === "technique"
                      ? tecArr
                      : item.name === "account"
                      ? accArr
                      : opeArr
                  }
                  value={
                    item.name === "product"
                      ? product
                      : item.name === "technique"
                      ? technique
                      : item.name === "account"
                      ? account
                      : operate
                  }
                />
              ) : item.type === "input" ? (
                item.name === "sales_mail" ? (
                  <MultiEmailComponent
                    labelName="销售邮箱"
                    starStatus={true}
                    emailList={emailList}
                    labelStyle={{ marginRight: 59 }}
                    callback={salesMailCallback}
                  />
                ) : (
                  <InputComponent
                    txt={item.txt}
                    name={item.name}
                    input={input}
                    placeholder={item.placeholder}
                    value={
                      item.name === "project"
                        ? project
                        : item.name === "name"
                        ? name
                        : item.name === "full_name"
                        ? full_name
                        : item.name === "user_company"
                        ? user_company
                        : item.name === "email"
                        ? email
                        : item.name === "contract"
                        ? contract
                        : opening
                    }
                  />
                )
              ) : item.type === "textarea" ? (
                <TextAreaComponent
                  txt={item.txt}
                  name={item.name}
                  textarea={textarea}
                  value={item.name === "describe" ? describe : info}
                />
              ) : (
                <RadioWordwrap
                  labelName={item.txt}
                  radioArr={radioArr}
                  value={is_supply}
                  labelNameStyle={{
                    marginRight: 69,
                    fontSize: 14
                  }}
                  radioChange={value => radioChange(value, item.name)}
                />
              )}
            </li>
            <li
              className={`np-ul-error${
                state.type === "editor" && item.name === "account"
                  ? " hide"
                  : ""
              }`}
            >
              {item.name === "project"
                ? proErr
                : item.name === "name"
                ? nameErr
                : item.name === "full_name"
                ? fullNameErr
                : item.name === "user_company"
                ? userCompanyErr
                : item.name === "email"
                ? emailErr
                : item.name === "sales_mail"
                ? salesMailErr
                : item.name === "contract"
                ? conErr
                : item.name === "opening"
                ? openingErr
                : item.name === "technique"
                ? tecErr
                : item.name === "operate"
                ? opeErr
                : item.name === "account"
                ? accErr
                : ""}
            </li>
          </Fragment>
        ))}
      </ul>
      <div className="new-project-btn">
        {/* <div className="np-btn-cancel">取消</div> */}
        <div
          className={`np-btn-sure ${
            click ? " linear-gradient-btn-hover" : " np-btn-sured"
          }`}
          onClick={sure}
        >
          确定
        </div>
      </div>
    </div>
  );
};
export default NewProject;
