"""Run the handbook's algorithms against brute force on random inputs (needs g++ with sanitizers)."""
import re, subprocess, os, sys
BOOK=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'book') + '/'
HDR="#include <bits/stdc++.h>\nusing namespace std;\nusing ll = long long;\nmt19937 R(777);\nint rnd(int a,int b){return uniform_int_distribution<int>(a,b)(R);}\n"
top = re.compile(r'^(template\s*<.*>\s*)?(struct|class|(?:[\w:<>,\s\*&]+?)\s+[\w:]+\s*\([^;]*\)\s*(const\s*)?\{)', re.M)
def defs(ch):
    src=open(BOOK+ch).read(); d=""
    for code in re.findall(r'```cpp\n(.*?)```',src,re.S):
        if 'int main' in code or not top.search(code) or re.search(r'^(for|while|if|cin|cout|return)\b',code,re.M): continue
        prog=HDR+d+code+"\nint main(){}\n"
        if subprocess.run(['g++','-std=c++20','-fsyntax-only','-x','c++','-'],input=prog,capture_output=True,text=True).returncode==0: d+=code+"\n"
    return d
T={}
T['01-cpp-for-cp.md']=r'''
int main(){ for(ll a=-50;a<=50;a++) for(ll b=-7;b<=7;b++) if(b){ assert(floor_div(a,b)==(ll)floor((long double)a/b)); assert(ceil_div(a,b)==(ll)ceil((long double)a/b)); assert(mod(a,abs(b))==((a%abs(b))+abs(b))%abs(b)); }
 for(ll x: {0LL,1LL,2LL,3LL,4LL,15LL,16LL,17LL,999999999999LL,1000000000000000000LL}){ ll r=isqrt(x); assert(r*r<=x && (r+1)*(r+1)>x);} puts("01 ok"); }'''
T['08-two-pointers.md']=r'''
int main(){ for(int it=0;it<300;it++){ int n=rnd(1,12),k=rnd(0,4); vector<int> a(n); for(int&x:a)x=rnd(1,4); long long b=0; for(int l=0;l<n;l++){ set<int> s; for(int r=l;r<n;r++){ s.insert(a[r]); if((int)s.size()<=k) b++; } } assert(atMost(a,k)==b); }
 assert(isSubsequence("ace","abcde") && !isSubsequence("aec","abcde")); puts("08 ok"); }'''
T['09-binary-search.md']=r'''
int main(){ for(int it=0;it<300;it++){ int n=rnd(1,5); vector<long long> k(n); for(auto&x:k)x=rnd(1,10); long long t=rnd(1,50); long long T=0; while(true){ long long m=0; for(auto x:k) m+=T/x; if(m>=t) break; T++; } assert(minTime(k,t)==T);} puts("09 ok"); }'''
T['10-strings-basics.md']=r'''
int main(){ for(int it=0;it<300;it++){ int n=rnd(1,8),k=rnd(0,n); string s; for(int i=0;i<n;i++) s+=char('a'+rnd(0,2)); string best="~"; for(int m=0;m<(1<<n);m++) if(__builtin_popcount(m)==k){ string t; for(int i=0;i<n;i++) if(!(m>>i&1)) t+=s[i]; best=min(best,t);} assert(removeK(s,k)==best);} 
 assert(balanced("(())()") && !balanced(")(")); puts("10 ok"); }'''
T['12-bits.md']=r'''
int main(){ long long x=0; for(long long n=0;n<200;n++){ x^=n; assert(xorUpTo(n)==x);} for(int it=0;it<200;it++){ int n=rnd(1,10); vector<long long> a(n); for(auto&v:a)v=rnd(0,1000); long long s=0; for(int i=0;i<n;i++) for(int j=i+1;j<n;j++) s+=a[i]^a[j]; assert(pairXorSum(a)==s);} 
 for(int it=0;it<50;it++){ int n=rnd(1,6); vector<long long> f(1<<n); for(auto&v:f)v=rnd(0,9); auto F=f; sos(F,n); for(int m=0;m<(1<<n);m++){ long long s=0; for(int t=0;t<(1<<n);t++) if((t&m)==t) s+=f[t]; assert(F[m]==s);} }
 for(int it=0;it<200;it++){ int n=rnd(1,10); vector<long long> v(n); XorBasis B; for(auto&x:v){x=rnd(0,500); B.insert(x);} long long best=0; for(int m=0;m<(1<<n);m++){ long long y=0; for(int i=0;i<n;i++) if(m>>i&1) y^=v[i]; best=max(best,y);} assert(B.maxXor()==best);} puts("12 ok"); }'''
T['15-combinatorics.md']=r'''
int main(){ for(int it=0;it<300;it++){ long long n=rnd(1,2000); int k=rnd(1,4); vector<long long> p; vector<long long> pr={2,3,5,7,11,13,17,19,23,29,31,37,41,43,47}; shuffle(pr.begin(),pr.end(),R); for(int i=0;i<k;i++) p.push_back(pr[i]); long long c=0; for(long long x=1;x<=n;x++){ bool d=false; for(auto q:p) if(x%q==0) d=true; c+=d; } assert(countDivisible(n,p)==c);} 
 auto C=pascal(20,1000000007); assert(C[10][3]==120); puts("15 ok"); }'''
T['18-stl-data-structures.md']=r'''
int main(){ for(int it=0;it<300;it++){ int n=rnd(1,15); vector<int> a(n); for(int&x:a)x=rnd(1,6); auto r=nearestSmallerLeft(a); for(int i=0;i<n;i++){ int e=-1; for(int j=i-1;j>=0;j--) if(a[j]<a[i]){e=j;break;} assert(r[i]==e);} int k=rnd(1,n); auto s=slidingMin(a,k); for(int i=0;i+k<=n;i++) assert(s[i]==*min_element(a.begin()+i,a.begin()+i+k)); } puts("18 ok"); }'''
T['19-fenwick-sparse-table.md']=r'''
int main(){ for(int it=0;it<300;it++){ int n=rnd(1,15); vector<int> a(n); for(int&x:a)x=rnd(1,6); long long inv=0; for(int i=0;i<n;i++) for(int j=i+1;j<n;j++) inv+=a[i]>a[j]; assert(inversions(a)==inv);
  Fenwick f(n); vector<int> c(n+1,0); for(int i=1;i<=n;i++){ c[i]=rnd(0,2); f.add(i,c[i]); } long long tot=0; for(int i=1;i<=n;i++) tot+=c[i]; for(long long k=1;k<=tot;k++){ int p=kth(f,k); long long s=0; int e=0; for(int i=1;i<=n;i++){ s+=c[i]; if(s>=k){e=i;break;} } assert(p==e);} 
  SparseTable st(a); for(int q=0;q<50;q++){ int l=rnd(0,n-1),r=rnd(l,n-1); assert(st.query(l,r)==*min_element(a.begin()+l,a.begin()+r+1)); } } puts("19 ok"); }'''
T['20-segment-tree.md']=r'''
int main(){ for(int it=0;it<200;it++){ int n=rnd(1,20); vector<long long> a(n); for(auto&x:a)x=rnd(-10,10); SegTree st(a); MaxSubarraySeg ms(a); LazySeg lz(n); for(int i=0;i<n;i++) lz.add(i,i,a[i]);
  for(int q=0;q<100;q++){ int op=rnd(0,2); int l=rnd(0,n-1),r=rnd(l,n-1);
   if(op==0){ long long v=rnd(-10,10); lz.add(l,l,v-a[l]); a[l]=v; st.set(l,v); ms.update(1,0,n-1,l,v); }
   else if(op==1){ long long v=rnd(-5,5); for(int i=l;i<=r;i++){a[i]+=v; st.set(i,a[i]); ms.update(1,0,n-1,i,a[i]);} lz.add(l,r,v); }
   else { assert(st.query(l,r+1)==*min_element(a.begin()+l,a.begin()+r+1)); long long s=0; for(int i=l;i<=r;i++) s+=a[i]; assert(lz.sumRange(l,r)==s);
     long long best=0; for(int i=l;i<=r;i++){ long long c=0; for(int j=i;j<=r;j++){ c+=a[j]; best=max(best,c);} } assert(ms.query(1,0,n-1,l,r).best==best); } } }
 // firstAtLeast on a max tree built recursively
 for(int it=0;it<100;it++){ int n=rnd(1,16); vector<long long> a(n); for(auto&x:a)x=rnd(0,20); vector<long long> t(4*n, LLONG_MIN); function<void(int,int,int)> b=[&](int x,int lo,int hi){ if(lo==hi){t[x]=a[lo];return;} int m=(lo+hi)/2; b(2*x,lo,m); b(2*x+1,m+1,hi); t[x]=max(t[2*x],t[2*x+1]); }; b(1,0,n-1); long long X=rnd(0,22); int e=-1; for(int i=0;i<n;i++) if(a[i]>=X){e=i;break;} assert(firstAtLeast(t,1,0,n-1,X)==e);} puts("20 ok"); }'''
T['21-offline-techniques.md']=r'''
int main(){ for(int it=0;it<200;it++){ int n=rnd(1,15); vector<int> a(n); for(int&x:a)x=rnd(1,5); int q=rnd(1,20); vector<array<int,3>> qs; for(int i=0;i<q;i++){ int l=rnd(0,n-1),r=rnd(l,n-1); qs.push_back({l,r,i}); } auto ans=distinctInRanges(a,qs); for(auto [l,r,id]:qs){ set<int> s(a.begin()+l,a.begin()+r+1); assert(ans[id]==(int)s.size()); }
  vector<long long> v(n); for(auto&x:v)x=rnd(-5,5); SqrtSum S(v); for(int t=0;t<50;t++){ int i=rnd(0,n-1); long long x=rnd(-5,5); S.set(i,x); v[i]=x; int l=rnd(0,n-1),r=rnd(l,n-1); long long s=0; for(int j=l;j<=r;j++) s+=v[j]; assert(S.sum(l,r)==s);} } puts("21 ok"); }'''
T['22-recursion-backtracking.md']=r'''
int main(){ for(int it=0;it<200;it++){ int n=rnd(1,12); vector<long long> a(n); for(auto&x:a)x=rnd(1,6); long long x=rnd(0,30); long long c=0; for(int m=0;m<(1<<n);m++){ long long s=0; for(int i=0;i<n;i++) if(m>>i&1) s+=a[i]; c+=s==x;} assert(countSubsets(a,x)==c);} 
 vector<pair<int,int>> out; hanoi(4,1,3,2,out); assert(out.size()==15); puts("22 ok"); }'''
T['24-dp-classic.md']=r'''
int main(){ for(int it=0;it<200;it++){ int n=rnd(1,8); vector<int> w(n); vector<long long> v(n); for(int i=0;i<n;i++){w[i]=rnd(1,6); v[i]=rnd(0,9);} int W=rnd(0,20); long long best=0; for(int m=0;m<(1<<n);m++){ int s=0; long long val=0; for(int i=0;i<n;i++) if(m>>i&1){s+=w[i]; val+=v[i];} if(s<=W) best=max(best,val);} assert(knapsack(w,v,W)==best);
  vector<int> a(n); for(int&x:a)x=rnd(1,5); int L=0; for(int m=1;m<(1<<n);m++){ vector<int> s; for(int i=0;i<n;i++) if(m>>i&1) s.push_back(a[i]); bool ok=true; for(size_t i=1;i<s.size();i++) if(s[i]<=s[i-1]) ok=false; if(ok) L=max(L,(int)s.size()); } assert(lis(a)==L); }
 assert(editDistance("kitten","sitting")==3); assert(editDistance("","abc")==3);
 for(int it=0;it<100;it++){ int n=rnd(1,10); vector<long long> a(n); for(auto&x:a)x=rnd(0,9); function<long long(int,int)> f=[&](int l,int r)->long long{ if(l>r) return 0; return max(a[l]-f(l+1,r), a[r]-f(l,r-1)); }; assert(removalGame(a)==f(0,n-1)); } puts("24 ok"); }'''
T['25-dp-advanced.md']=r'''
int main(){ for(int it=0;it<100;it++){ int n=rnd(1,6); vector<vector<int>> ok(n, vector<int>(n)); for(auto&r:ok) for(int&x:r) x=rnd(0,1); vector<int> p(n); iota(p.begin(),p.end(),0); long long c=0; do{ bool g=true; for(int i=0;i<n;i++) if(!ok[i][p[i]]) g=false; c+=g; }while(next_permutation(p.begin(),p.end())); assert(countMatchings(ok)==c);} 
 for(long long N: {0LL,1LL,9LL,10LL,11LL,99LL,100LL,123LL,1000LL,4567LL}){ long long c=0; for(long long x=0;x<=N;x++){ string s=to_string(x); bool g=true; for(size_t i=1;i<s.size();i++) if(s[i]==s[i-1]) g=false; c+=g;} assert(countNoAdjacentEqual(N)==c);} 
 for(int it=0;it<100;it++){ int n=rnd(1,4); vector<int> a(n); for(int&x:a)x=rnd(0,4); int K=rnd(0,8); long long c=0; function<void(int,int)> go=[&](int i,int left){ if(i==n){ c+=left==0; return;} for(int g=0;g<=a[i]&&g<=left;g++) go(i+1,left-g); }; go(0,K); assert(candies(a,K)==c%1000000007);} puts("25 ok"); }'''
T['28-dsu-mst.md']=r'''
int main(){ for(int it=0;it<200;it++){ int n=rnd(2,7); vector<array<long long,3>> e; for(int i=0;i<rnd(0,12);i++){ int u=rnd(1,n),v=rnd(1,n); if(u!=v) e.push_back({(long long)rnd(1,9),u,v}); }
  // brute MST: try all subsets of n-1 edges
  long long best=LLONG_MAX; int m=e.size(); for(int mk=0;mk<(1<<m);mk++) if(__builtin_popcount(mk)==n-1){ DSU d(n+1); long long s=0; bool ok=true; for(int i=0;i<m;i++) if(mk>>i&1){ if(!d.unite(e[i][1],e[i][2])) ok=false; s+=e[i][0]; } if(ok) best=min(best,s);} 
  assert(kruskal(n,e)==(best==LLONG_MAX?-1:best));
  ParityDSU P(n); vector<int> col(n,-1); bool okall=true; // compare with brute 2-coloring constraints
  vector<array<int,3>> cons; for(int i=0;i<rnd(0,8);i++) cons.push_back({rnd(0,n-1),rnd(0,n-1),rnd(0,1)});
  bool feasible=false; for(int m2=0;m2<(1<<n);m2++){ bool g=true; for(auto [a,b,d]:cons) if(((m2>>a&1)^(m2>>b&1))!=d) g=false; if(g){feasible=true;break;} }
  for(auto [a,b,d]:cons) if(!P.rel(a,b,d)) okall=false; assert(okall==feasible); (void)col; } puts("28 ok"); }'''
T['29-dag-scc.md']=r'''
int main(){ for(int it=0;it<200;it++){ int n=rnd(1,8); vector<vector<int>> g(n+1); SCC s(n); vector<vector<bool>> reach(n+1, vector<bool>(n+1,false)); for(int i=1;i<=n;i++) reach[i][i]=true;
  for(int e=0;e<rnd(0,14);e++){ int u=rnd(1,n),v=rnd(1,n); g[u].push_back(v); s.addEdge(u,v); reach[u][v]=true; }
  for(int k=1;k<=n;k++) for(int i=1;i<=n;i++) for(int j=1;j<=n;j++) if(reach[i][k]&&reach[k][j]) reach[i][j]=true;
  s.run(); for(int a=1;a<=n;a++) for(int b=1;b<=n;b++){ assert((s.comp[a]==s.comp[b])==(reach[a][b]&&reach[b][a])); if(reach[a][b]&&!reach[b][a]) assert(s.comp[a]<s.comp[b]); }
  auto ord=topoSort(n,g); bool cyc=false; for(int a=1;a<=n;a++) for(int b:g[a]) if(a==b||(reach[b][a])) cyc=true; assert(ord.empty()==cyc); }
 vector<int> f={1,2,0,0}; auto up=buildLift(f); for(int v=0;v<4;v++) for(long long k=0;k<20;k++){ int x=v; for(int i=0;i<k;i++) x=f[x]; assert(jump(up,v,k)==x);} puts("29 ok"); }'''
T['31-graphs-advanced.md']=r'''
int main(){ for(int it=0;it<200;it++){ int n=rnd(1,7); vector<pair<int,int>> ed; for(int i=0;i<rnd(0,10);i++){ int u=rnd(1,n),v=rnd(1,n); if(u!=v) ed.push_back({u,v}); }
  Bridges B(n,ed);
  auto comps=[&](int skipV,int skipE){ vector<int> c(n+1,-1); int k=0; for(int s=1;s<=n;s++){ if(s==skipV||c[s]!=-1) continue; vector<int> st={s}; c[s]=k; while(!st.empty()){ int v=st.back(); st.pop_back(); for(int i=0;i<(int)ed.size();i++){ if(i==skipE) continue; auto [a,b]=ed[i]; int o=-1; if(a==v) o=b; else if(b==v) o=a; if(o!=-1&&o!=skipV&&c[o]==-1){c[o]=k; st.push_back(o);} } } k++; } return k; };
  int base=comps(-1,-1); for(int i=0;i<(int)ed.size();i++) assert(B.isBridge[i]==(comps(-1,i)>base));
  for(int v=1;v<=n;v++){ int after=comps(v,-1); bool iso=true; for(auto [a,b]:ed) if(a==v||b==v) iso=false; bool cut = !iso && after>base; assert(B.isCut[v]==cut); } }
 { vector<pair<int,int>> e={{1,2},{2,3},{3,1},{1,4},{4,5},{5,1}}; auto p=eulerCircuit(5,e,1); assert(p.size()==7 && p.front()==1 && p.back()==1); }
 for(int it=0;it<100;it++){ int L=rnd(1,5),Rn=rnd(1,5); Kuhn K(L,Rn); vector<vector<int>> adj(L); for(int i=0;i<L;i++) for(int j=0;j<Rn;j++) if(rnd(0,1)){ K.g[i].push_back(j); adj[i].push_back(j);} int best=0; function<void(int,int,int)> go=[&](int i,int used,int c){ if(i==L){best=max(best,c);return;} go(i+1,used,c); for(int j:adj[i]) if(!(used>>j&1)) go(i+1,used|1<<j,c+1); }; go(0,0,0); assert(K.maxMatching()==best);} puts("31 ok"); }'''
T['32-string-algorithms.md']=r'''
int main(){ for(int it=0;it<200;it++){ int n=rnd(1,20); string s; for(int i=0;i<n;i++) s+=char('a'+rnd(0,1)); Hasher H(s); auto pi=prefixFunction(s); auto z=zFunction(s);
  for(int q=0;q<30;q++){ int a=rnd(0,n-1),len=rnd(0,n-a),b=rnd(0,n-len); assert((H.get(a,a+len)==H.get(b,b+len))==(s.substr(a,len)==s.substr(b,len))); }
  for(int i=1;i<n;i++){ int k=0; while(i+k<n&&s[k]==s[i+k]) k++; assert(z[i]==k);} }
 for(int it=0;it<100;it++){ int n=rnd(1,10); vector<int> v(n); BinaryTrie T; for(int&x:v){x=rnd(0,1000); T.insert(x);} int x=rnd(0,1000); int b=0; for(int y:v) b=max(b,x^y); assert(T.maxXor(x)==b);} 
 Trie tr; tr.insert("abc"); tr.insert("ab"); assert(tr.endCount.size()==4); puts("32 ok"); }'''
fails=0
for ch,mainsrc in T.items():
    prog=HDR+defs(ch)+mainsrc
    open('/tmp/cp18_snippet.cpp','w').write(prog)
    r=subprocess.run(['g++','-std=c++20','-O1','-fsanitize=address,undefined','-o','/tmp/cp18_snippet','/tmp/cp18_snippet.cpp'],capture_output=True,text=True)
    if r.returncode!=0: print('COMPILE FAIL',ch,r.stderr[:1500]); fails+=1; continue
    r=subprocess.run(['/tmp/cp18_snippet'],capture_output=True,text=True,timeout=300)
    out=(r.stdout+r.stderr).strip()
    if r.returncode!=0: print('RUN FAIL',ch,out[:800]); fails+=1
    else: print(out)
print('fails',fails)
